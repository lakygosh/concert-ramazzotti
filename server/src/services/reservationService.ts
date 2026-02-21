import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../config';
import { AppError } from '../middleware/errorHandler';
import {
  CreateReservationRequest,
  ModifyReservationRequest,
  ReservationResponse,
  TicketSelection,
  SeatingZone,
} from '@concert/shared';
import { calculateDiscounts } from './discountService';
import { createPromoCode, validatePromoCode, redeemPromoCode, invalidatePromoCodeForReservation } from './promoCodeService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DbRow = any;

async function checkAndDecrementSeats(
  tickets: TicketSelection[],
  concertId: string
): Promise<SeatingZone[]> {
  const { data: zones, error } = await supabase
    .from('seating_zones')
    .select('*')
    .eq('concert_id', concertId);

  if (error || !zones) throw new AppError(500, 'Failed to fetch zones');

  const zoneMap = new Map(zones.map((z: DbRow) => [z.id as string, z as SeatingZone]));

  for (const { zoneId, quantity } of tickets) {
    const zone = zoneMap.get(zoneId);
    if (!zone) throw new AppError(400, `Invalid zone: ${zoneId}`);
    if (zone.available_seats < quantity) {
      throw new AppError(409, `Not enough seats in ${zone.name}. Available: ${zone.available_seats}`);
    }
  }

  for (const { zoneId, quantity } of tickets) {
    const zone = zoneMap.get(zoneId)!;
    const { error: updateError } = await supabase
      .from('seating_zones')
      .update({ available_seats: zone.available_seats - quantity })
      .eq('id', zoneId)
      .eq('available_seats', zone.available_seats);

    if (updateError) {
      throw new AppError(409, 'Seat availability changed. Please try again.');
    }
  }

  return zones as SeatingZone[];
}

async function incrementSeats(tickets: { zone_id: string; count: number }[]): Promise<void> {
  for (const { zone_id, count } of tickets) {
    const { data: zone } = await supabase
      .from('seating_zones')
      .select('available_seats')
      .eq('id', zone_id)
      .single();

    if (zone) {
      await supabase
        .from('seating_zones')
        .update({ available_seats: (zone as DbRow).available_seats + count })
        .eq('id', zone_id);
    }
  }
}

function buildReservationResponse(
  reservation: DbRow,
  tickets: DbRow[],
  zones: SeatingZone[],
  promoCode: string | null,
  promoCodeStatus: 'unused' | 'used' | 'invalid' | null = null
): ReservationResponse {
  const zoneMap = new Map(zones.map((z) => [z.id, z]));

  return {
    ...reservation,
    tickets: tickets.map((t: DbRow) => ({
      id: t.id,
      zone_id: t.zone_id,
      zone_name: zoneMap.get(t.zone_id)?.name || 'Unknown',
      unit_price: Number(t.unit_price),
      is_discounted: t.is_discounted,
    })),
    subtotal: Number(reservation.subtotal),
    quantity_discount: Number(reservation.quantity_discount),
    early_bird_discount: Number(reservation.early_bird_discount),
    promo_discount: Number(reservation.promo_discount),
    total: Number(reservation.total),
    promo_code: promoCode,
    promo_code_status: promoCodeStatus,
  };
}

export async function createReservation(
  req: CreateReservationRequest
): Promise<ReservationResponse> {
  const { data: concert, error: concertError } = await supabase
    .from('concerts')
    .select('*')
    .eq('id', req.concertId)
    .single();

  if (concertError || !concert) throw new AppError(404, 'Concert not found');

  const validTickets = req.tickets.filter((t: TicketSelection) => t.quantity > 0);
  if (validTickets.length === 0) throw new AppError(400, 'No tickets selected');

  const zones = await checkAndDecrementSeats(validTickets, req.concertId);
  const isEarlyBird = new Date() < new Date((concert as DbRow).early_bird_deadline);

  let promoResult: { valid: boolean; discountPct: number; promoId?: string } | null = null;
  if (req.promoCode) {
    promoResult = await validatePromoCode(req.promoCode, req.concertId);
    if (!promoResult.valid) throw new AppError(400, 'Invalid or already used promo code');
  }

  const pricing = calculateDiscounts(
    validTickets,
    zones,
    isEarlyBird,
    promoResult?.discountPct || null
  );

  const token = uuidv4();
  const { data: reservation, error: resError } = await supabase
    .from('reservations')
    .insert({
      token,
      concert_id: req.concertId,
      first_name: req.firstName,
      last_name: req.lastName,
      company: req.company || null,
      address_line_1: req.addressLine1,
      address_line_2: req.addressLine2 || null,
      postal_code: req.postalCode,
      city: req.city,
      country: req.country,
      email: req.email,
      status: 'active',
      subtotal: pricing.subtotal,
      quantity_discount: pricing.quantityDiscount,
      early_bird_applied: isEarlyBird,
      early_bird_discount: pricing.earlyBirdDiscount,
      promo_discount: pricing.promoDiscount,
      total: pricing.total,
    })
    .select()
    .single();

  if (resError || !reservation) {
    throw new AppError(500, 'Failed to create reservation', resError?.message);
  }

  const ticketInserts = pricing.ticketDetails.map((t) => ({
    reservation_id: (reservation as DbRow).id,
    zone_id: t.zoneId,
    unit_price: t.unitPrice,
    is_discounted: t.isDiscounted,
  }));

  const { data: insertedTickets, error: ticketError } = await supabase
    .from('reserved_tickets')
    .insert(ticketInserts)
    .select();

  if (ticketError) throw new AppError(500, 'Failed to create tickets', ticketError.message);

  if (promoResult?.valid && promoResult.promoId) {
    await redeemPromoCode(promoResult.promoId, (reservation as DbRow).id);
  }

  const generatedPromoCode = await createPromoCode((reservation as DbRow).id);

  return buildReservationResponse(reservation, insertedTickets || [], zones, generatedPromoCode, 'unused');
}

export async function lookupReservation(
  token: string,
  email: string
): Promise<ReservationResponse> {
  const { data: reservation, error } = await supabase
    .from('reservations')
    .select('*')
    .eq('token', token)
    .eq('email', email)
    .single();

  if (error || !reservation) {
    throw new AppError(404, 'Reservation not found. Check your token and email.');
  }

  const res = reservation as DbRow;

  const { data: tickets } = await supabase
    .from('reserved_tickets')
    .select('*')
    .eq('reservation_id', res.id);

  const { data: zones } = await supabase
    .from('seating_zones')
    .select('*')
    .eq('concert_id', res.concert_id);

  const { data: promoData } = await supabase
    .from('promo_codes')
    .select('code, status')
    .eq('originating_reservation_id', res.id)
    .single();

  return buildReservationResponse(
    res,
    tickets || [],
    (zones || []) as SeatingZone[],
    (promoData as DbRow)?.code || null,
    (promoData as DbRow)?.status || null
  );
}

export async function modifyReservation(
  token: string,
  req: ModifyReservationRequest
): Promise<ReservationResponse> {
  const { data: reservation, error } = await supabase
    .from('reservations')
    .select('*')
    .eq('token', token)
    .eq('email', req.email)
    .eq('status', 'active')
    .single();

  if (error || !reservation) {
    throw new AppError(404, 'Active reservation not found. Check your token and email.');
  }

  const res = reservation as DbRow;

  const { data: currentTickets } = await supabase
    .from('reserved_tickets')
    .select('*')
    .eq('reservation_id', res.id);

  const currentByZone = new Map<string, number>();
  for (const t of (currentTickets || []) as DbRow[]) {
    currentByZone.set(t.zone_id, (currentByZone.get(t.zone_id) || 0) + 1);
  }

  const newTickets = req.tickets.filter((t: TicketSelection) => t.quantity > 0);
  const newByZone = new Map<string, number>(newTickets.map((t) => [t.zoneId, t.quantity]));

  const toAdd: TicketSelection[] = [];
  const toRemove: { zoneId: string; count: number }[] = [];

  const allZoneIds = new Set([...currentByZone.keys(), ...newByZone.keys()]);
  for (const zoneId of allZoneIds) {
    const current = currentByZone.get(zoneId) || 0;
    const desired = newByZone.get(zoneId) || 0;
    const diff = desired - current;

    if (diff > 0) {
      toAdd.push({ zoneId, quantity: diff });
    } else if (diff < 0) {
      toRemove.push({ zoneId, count: Math.abs(diff) });
    }
  }

  const totalNewTickets = newTickets.reduce((sum: number, t: TicketSelection) => sum + t.quantity, 0);
  if (totalNewTickets === 0) {
    throw new AppError(400, 'Cannot remove all tickets. Use cancel instead.');
  }

  if (toRemove.length > 0) {
    await incrementSeats(toRemove.map((r) => ({ zone_id: r.zoneId, count: r.count })));
  }

  if (toAdd.length > 0) {
    await checkAndDecrementSeats(toAdd, res.concert_id);
  }

  await supabase
    .from('reserved_tickets')
    .delete()
    .eq('reservation_id', res.id);

  const { data: zones } = await supabase
    .from('seating_zones')
    .select('*')
    .eq('concert_id', res.concert_id);

  const { data: concert } = await supabase
    .from('concerts')
    .select('early_bird_deadline')
    .eq('id', res.concert_id)
    .single();

  const isEarlyBird = concert ? new Date() < new Date((concert as DbRow).early_bird_deadline) : false;

  const { data: usedPromo } = await supabase
    .from('promo_codes')
    .select('*')
    .eq('redeeming_reservation_id', res.id)
    .eq('status', 'used')
    .single();

  const promoDiscountPct = usedPromo ? 5 : null;

  const pricing = calculateDiscounts(newTickets, (zones || []) as SeatingZone[], isEarlyBird, promoDiscountPct);

  const ticketInserts = pricing.ticketDetails.map((t) => ({
    reservation_id: res.id,
    zone_id: t.zoneId,
    unit_price: t.unitPrice,
    is_discounted: t.isDiscounted,
  }));

  const { data: insertedTickets } = await supabase
    .from('reserved_tickets')
    .insert(ticketInserts)
    .select();

  const { data: updatedReservation } = await supabase
    .from('reservations')
    .update({
      subtotal: pricing.subtotal,
      quantity_discount: pricing.quantityDiscount,
      early_bird_applied: isEarlyBird,
      early_bird_discount: pricing.earlyBirdDiscount,
      promo_discount: pricing.promoDiscount,
      total: pricing.total,
      updated_at: new Date().toISOString(),
    })
    .eq('id', res.id)
    .select()
    .single();

  const { data: promoData } = await supabase
    .from('promo_codes')
    .select('code, status')
    .eq('originating_reservation_id', res.id)
    .single();

  return buildReservationResponse(
    updatedReservation || res,
    insertedTickets || [],
    (zones || []) as SeatingZone[],
    (promoData as DbRow)?.code || null,
    (promoData as DbRow)?.status || null
  );
}

export async function cancelReservation(
  token: string,
  email: string
): Promise<void> {
  const { data: reservation, error } = await supabase
    .from('reservations')
    .select('*')
    .eq('token', token)
    .eq('email', email)
    .eq('status', 'active')
    .single();

  if (error || !reservation) {
    throw new AppError(404, 'Active reservation not found. Check your token and email.');
  }

  const res = reservation as DbRow;

  const { data: tickets } = await supabase
    .from('reserved_tickets')
    .select('zone_id')
    .eq('reservation_id', res.id);

  const zoneCountMap = new Map<string, number>();
  for (const t of (tickets || []) as DbRow[]) {
    zoneCountMap.set(t.zone_id, (zoneCountMap.get(t.zone_id) || 0) + 1);
  }

  await incrementSeats(
    Array.from(zoneCountMap.entries()).map(([zone_id, count]) => ({ zone_id, count }))
  );

  await supabase
    .from('reservations')
    .update({ status: 'cancelled', updated_at: new Date().toISOString() })
    .eq('id', res.id);

  // Invalidate this reservation's own promo code (if unused)
  await invalidatePromoCodeForReservation(res.id);

  // If this reservation used someone else's promo code, re-activate it
  const { data: usedPromo } = await supabase
    .from('promo_codes')
    .select('id, originating_reservation_id')
    .eq('redeeming_reservation_id', res.id)
    .eq('status', 'used')
    .single();

  if (usedPromo) {
    // Re-activate the promo code so it can be used again
    await supabase
      .from('promo_codes')
      .update({
        status: 'unused',
        redeeming_reservation_id: null,
      })
      .eq('id', (usedPromo as DbRow).id);

    // Remove gift_earned flag from the originating reservation
    await supabase
      .from('reservations')
      .update({ gift_earned: false })
      .eq('id', (usedPromo as DbRow).originating_reservation_id);
  }
}
