import { PriceBreakdown, TicketSelection, SeatingZone } from '@concert/shared';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateDiscounts(
  tickets: TicketSelection[],
  zones: SeatingZone[],
  isEarlyBird: boolean,
  promoDiscountPct: number | null
): PriceBreakdown {
  const zoneMap = new Map(zones.map((z) => [z.id, z]));

  let subtotal = 0;
  let quantityDiscount = 0;
  const ticketDetails: PriceBreakdown['ticketDetails'] = [];

  for (const { zoneId, quantity } of tickets) {
    const zone = zoneMap.get(zoneId);
    if (!zone) continue;

    const unitPrice = Number(zone.price);

    for (let i = 1; i <= quantity; i++) {
      const isFifth = i % 5 === 0;
      subtotal += unitPrice;

      if (isFifth) {
        quantityDiscount += unitPrice * 0.5;
      }

      ticketDetails.push({
        zoneId,
        unitPrice,
        isDiscounted: isFifth,
      });
    }
  }

  const afterQuantity = subtotal - quantityDiscount;
  const earlyBirdDiscount = isEarlyBird ? round2(afterQuantity * 0.1) : 0;
  const afterEarlyBird = afterQuantity - earlyBirdDiscount;
  const promoDiscount = promoDiscountPct
    ? round2(afterEarlyBird * (promoDiscountPct / 100))
    : 0;
  const total = Math.max(round2(afterEarlyBird - promoDiscount), 0);

  return {
    subtotal: round2(subtotal),
    quantityDiscount: round2(quantityDiscount),
    earlyBirdDiscount: round2(earlyBirdDiscount),
    promoDiscount: round2(promoDiscount),
    total,
    ticketDetails,
  };
}
