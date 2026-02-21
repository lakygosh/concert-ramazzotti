import type { PriceBreakdown, SeatingZone, TicketSelection } from '@concert/shared';

interface Props {
  pricing: PriceBreakdown;
  tickets: TicketSelection[];
  zones: SeatingZone[];
  isEarlyBird: boolean;
  hasPromo: boolean;
}

export default function OrderSummary({ pricing, tickets, zones, isEarlyBird, hasPromo }: Props) {
  const zoneMap = new Map(zones.map((z) => [z.id, z]));
  const activeTickets = tickets.filter((t) => t.quantity > 0);

  if (activeTickets.length === 0) {
    return (
      <div className="p-6 bg-surface-light border border-surface-lighter rounded-lg">
        <h3 className="text-lg font-semibold text-white mb-2">Order Summary</h3>
        <p className="text-gray-400">Select tickets to see pricing</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-surface-light border border-surface-lighter rounded-lg">
      <h3 className="text-lg font-semibold text-white mb-4">Order Summary</h3>

      {/* Line items per zone */}
      <div className="space-y-2 mb-4">
        {activeTickets.map(({ zoneId, quantity }) => {
          const zone = zoneMap.get(zoneId);
          if (!zone) return null;
          const fifthCount = Math.floor(quantity / 5);
          return (
            <div key={zoneId}>
              <div className="flex justify-between text-sm">
                <span className="text-gray-300">
                  {zone.name} x {quantity}
                </span>
                <span className="text-white">
                  {(zone.price * quantity).toLocaleString()} RSD
                </span>
              </div>
              {fifthCount > 0 && (
                <div className="text-xs text-accent ml-4">
                  {fifthCount} ticket{fifthCount > 1 ? 's' : ''} at 50% off (every 5th ticket)
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-surface-lighter pt-3 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Subtotal</span>
          <span className="text-gray-300">{pricing.subtotal.toLocaleString()} RSD</span>
        </div>

        {pricing.quantityDiscount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-green-400">Quantity discount (every 5th ticket)</span>
            <span className="text-green-400">-{pricing.quantityDiscount.toLocaleString()} RSD</span>
          </div>
        )}

        {isEarlyBird && pricing.earlyBirdDiscount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-green-400">Early bird discount (10%)</span>
            <span className="text-green-400">-{pricing.earlyBirdDiscount.toLocaleString()} RSD</span>
          </div>
        )}

        {hasPromo && pricing.promoDiscount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-green-400">Promo code discount (5%)</span>
            <span className="text-green-400">-{pricing.promoDiscount.toLocaleString()} RSD</span>
          </div>
        )}

        <div className="flex justify-between text-lg font-bold border-t border-surface-lighter pt-3 mt-3">
          <span className="text-white">Total</span>
          <span className="text-accent">{pricing.total.toLocaleString()} RSD</span>
        </div>
      </div>
    </div>
  );
}
