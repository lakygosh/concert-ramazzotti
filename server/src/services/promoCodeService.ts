import { supabase } from '../config';
import { AppError } from '../middleware/errorHandler';
import { customAlphabet } from 'nanoid';

const generateCode = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);

export async function createPromoCode(reservationId: string): Promise<string> {
  let code: string;
  let attempts = 0;

  // Generate a unique code (retry on collision)
  while (true) {
    code = generateCode();
    const { error } = await supabase.from('promo_codes').insert({
      code,
      originating_reservation_id: reservationId,
      status: 'unused',
    });

    if (!error) break;
    if (++attempts > 5) throw new AppError(500, 'Failed to generate promo code');
  }

  return code;
}

export async function validatePromoCode(
  code: string,
  concertId: string
): Promise<{ valid: boolean; discountPct: number; promoId?: string }> {
  const { data, error } = await supabase
    .from('promo_codes')
    .select('id, status, originating_reservation_id')
    .eq('code', code.toUpperCase())
    .eq('status', 'unused')
    .single();

  if (error || !data) {
    return { valid: false, discountPct: 0 };
  }

  // Verify the originating reservation is for the same concert and is active
  const { data: reservation } = await supabase
    .from('reservations')
    .select('concert_id, status')
    .eq('id', data.originating_reservation_id)
    .single();

  if (!reservation || reservation.concert_id !== concertId || reservation.status !== 'active') {
    return { valid: false, discountPct: 0 };
  }

  return { valid: true, discountPct: 5, promoId: data.id };
}

export async function redeemPromoCode(
  promoId: string,
  redeemingReservationId: string
): Promise<void> {
  // Mark promo code as used
  const { error: promoError } = await supabase
    .from('promo_codes')
    .update({
      status: 'used',
      redeeming_reservation_id: redeemingReservationId,
    })
    .eq('id', promoId)
    .eq('status', 'unused');

  if (promoError) throw new AppError(500, 'Failed to redeem promo code');

  // Set gift_earned on the originating reservation
  const { data: promo } = await supabase
    .from('promo_codes')
    .select('originating_reservation_id')
    .eq('id', promoId)
    .single();

  if (promo) {
    await supabase
      .from('reservations')
      .update({ gift_earned: true })
      .eq('id', promo.originating_reservation_id);
  }
}

export async function invalidatePromoCodeForReservation(
  reservationId: string
): Promise<void> {
  // If the promo code hasn't been used yet, mark as invalid
  await supabase
    .from('promo_codes')
    .update({ status: 'invalid' })
    .eq('originating_reservation_id', reservationId)
    .eq('status', 'unused');
}
