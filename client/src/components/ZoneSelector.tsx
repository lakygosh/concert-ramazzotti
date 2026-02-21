import type { SeatingZone, TicketSelection } from '@concert/shared';

interface Props {
  zones: SeatingZone[];
  selections: TicketSelection[];
  onChange: (selections: TicketSelection[]) => void;
}

export default function ZoneSelector({ zones, selections, onChange }: Props) {
  const getQuantity = (zoneId: string) =>
    selections.find((s) => s.zoneId === zoneId)?.quantity || 0;

  const setQuantity = (zoneId: string, quantity: number) => {
    const existing = selections.filter((s) => s.zoneId !== zoneId);
    if (quantity > 0) {
      onChange([...existing, { zoneId, quantity }]);
    } else {
      onChange(existing);
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-white">Select Tickets</h3>
      {zones.map((zone) => {
        const qty = getQuantity(zone.id);
        const maxSeats = zone.available_seats;
        const soldOut = maxSeats === 0;

        return (
          <div
            key={zone.id}
            className={`flex items-center justify-between p-4 rounded-lg border ${
              soldOut
                ? 'border-red-900/50 bg-red-950/20 opacity-60'
                : 'border-surface-lighter bg-surface-light'
            }`}
          >
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-white">{zone.name}</span>
                {soldOut && (
                  <span className="text-xs bg-red-900 text-red-200 px-2 py-0.5 rounded">SOLD OUT</span>
                )}
              </div>
              <div className="text-sm text-gray-400 mt-1">
                {zone.price.toLocaleString()} RSD per ticket
                <span className="mx-2">·</span>
                {maxSeats} seats available
              </div>
            </div>

            {!soldOut && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity(zone.id, Math.max(0, qty - 1))}
                  disabled={qty === 0}
                  className="w-8 h-8 rounded-full border border-surface-lighter bg-surface text-white flex items-center justify-center hover:bg-surface-lighter disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  -
                </button>
                <span className="w-8 text-center font-semibold text-white">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(zone.id, Math.min(maxSeats, qty + 1))}
                  disabled={qty >= maxSeats}
                  className="w-8 h-8 rounded-full border border-surface-lighter bg-surface text-white flex items-center justify-center hover:bg-surface-lighter disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  +
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
