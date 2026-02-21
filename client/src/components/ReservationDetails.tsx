import type { ReservationResponse } from '@concert/shared';

interface Props {
  reservation: ReservationResponse;
}

export default function ReservationDetails({ reservation }: Props) {
  // Group tickets by zone
  const ticketsByZone = new Map<string, { zoneName: string; tickets: typeof reservation.tickets }>();
  for (const ticket of reservation.tickets) {
    const existing = ticketsByZone.get(ticket.zone_id) || { zoneName: ticket.zone_name, tickets: [] };
    existing.tickets.push(ticket);
    ticketsByZone.set(ticket.zone_id, existing);
  }

  return (
    <div className="space-y-6">
      {/* Customer info */}
      <div className="p-4 bg-surface-light border border-surface-lighter rounded-lg">
        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-2">Buyer Information</h4>
        <p className="text-white">{reservation.first_name} {reservation.last_name}</p>
        {reservation.company && <p className="text-gray-400 text-sm">{reservation.company}</p>}
        <p className="text-gray-400 text-sm">{reservation.address_line_1}</p>
        {reservation.address_line_2 && <p className="text-gray-400 text-sm">{reservation.address_line_2}</p>}
        <p className="text-gray-400 text-sm">
          {reservation.postal_code} {reservation.city}, {reservation.country}
        </p>
        <p className="text-gray-400 text-sm">{reservation.email}</p>
      </div>

      {/* Tickets */}
      <div className="p-4 bg-surface-light border border-surface-lighter rounded-lg">
        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Tickets</h4>
        <div className="space-y-2">
          {Array.from(ticketsByZone.entries()).map(([zoneId, { zoneName, tickets }]) => {
            const discountedCount = tickets.filter((t) => t.is_discounted).length;
            return (
              <div key={zoneId} className="flex justify-between items-center">
                <div>
                  <span className="text-white font-medium">{zoneName}</span>
                  <span className="text-gray-400 text-sm ml-2">x {tickets.length}</span>
                  {discountedCount > 0 && (
                    <span className="text-green-400 text-xs ml-2">
                      ({discountedCount} at 50% off)
                    </span>
                  )}
                </div>
                <span className="text-gray-300">
                  {tickets[0].unit_price.toLocaleString()} RSD each
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pricing */}
      <div className="p-4 bg-surface-light border border-surface-lighter rounded-lg">
        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Pricing</h4>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Subtotal</span>
            <span className="text-gray-300">{reservation.subtotal.toLocaleString()} RSD</span>
          </div>
          {reservation.quantity_discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-green-400">Quantity discount</span>
              <span className="text-green-400">-{reservation.quantity_discount.toLocaleString()} RSD</span>
            </div>
          )}
          {reservation.early_bird_applied && reservation.early_bird_discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-green-400">Early bird (10%)</span>
              <span className="text-green-400">-{reservation.early_bird_discount.toLocaleString()} RSD</span>
            </div>
          )}
          {reservation.promo_discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-green-400">Promo code (5%)</span>
              <span className="text-green-400">-{reservation.promo_discount.toLocaleString()} RSD</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold border-t border-surface-lighter pt-2 mt-2">
            <span className="text-white">Total</span>
            <span className="text-accent">{reservation.total.toLocaleString()} RSD</span>
          </div>
        </div>
      </div>

      {/* Promo code status */}
      {reservation.promo_code && (
        <div className="p-4 bg-surface-light border border-surface-lighter rounded-lg">
          <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Your Promo Code</h4>
          <div className="flex items-center justify-between">
            <code className="text-lg text-white font-mono tracking-widest">{reservation.promo_code}</code>
            {reservation.promo_code_status === 'unused' && (
              <span className="text-xs bg-blue-900/50 text-blue-300 px-3 py-1 rounded-full">Not yet used</span>
            )}
            {reservation.promo_code_status === 'used' && (
              <span className="text-xs bg-green-900/50 text-green-300 px-3 py-1 rounded-full">Used by a friend</span>
            )}
            {reservation.promo_code_status === 'invalid' && (
              <span className="text-xs bg-red-900/50 text-red-300 px-3 py-1 rounded-full">Invalidated</span>
            )}
          </div>
          {reservation.promo_code_status === 'unused' && (
            <p className="text-gray-400 text-xs mt-2">Share this code with a friend — they get 5% off and you earn a gift!</p>
          )}
        </div>
      )}

      {/* Gift status */}
      {reservation.gift_earned ? (
        <div className="p-4 bg-green-950/30 border border-green-800 rounded-lg">
          <p className="text-green-300 font-medium">
            &#127873; Someone used your promo code! A gift has been placed under your seat.
          </p>
        </div>
      ) : reservation.promo_code_status === 'unused' && reservation.status === 'active' ? (
        <div className="p-4 bg-surface-light border border-surface-lighter rounded-lg">
          <p className="text-gray-400 text-sm">
            No gift yet — share your promo code to earn one!
          </p>
        </div>
      ) : null}
    </div>
  );
}
