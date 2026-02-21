import { useState, useEffect } from 'react';
import { api } from '../api/client';
import type { ReservationResponse, ConcertDetail, TicketSelection } from '@concert/shared';
import { calculateDiscounts } from '../utils/discountCalc';
import TokenLookup from '../components/TokenLookup';
import ReservationDetails from '../components/ReservationDetails';
import ZoneSelector from '../components/ZoneSelector';
import OrderSummary from '../components/OrderSummary';

const CONCERT_ID = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

export default function ManageReservationPage() {
  const [reservation, setReservation] = useState<ReservationResponse | null>(null);
  const [concert, setConcert] = useState<ConcertDetail | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [mode, setMode] = useState<'lookup' | 'view' | 'modify'>('lookup');

  // Modify state
  const [modifyTickets, setModifyTickets] = useState<TicketSelection[]>([]);
  const [modifyLoading, setModifyLoading] = useState(false);
  const [modifyError, setModifyError] = useState<string | null>(null);

  // Cancel state
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  // Store email for subsequent calls
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');

  useEffect(() => {
    api.get<ConcertDetail>(`/concerts/${CONCERT_ID}`).then(setConcert).catch(console.error);
  }, []);

  const handleLookup = async (tkn: string, eml: string) => {
    setLookupLoading(true);
    setLookupError(null);
    try {
      const result = await api.post<ReservationResponse>('/reservations/lookup', {
        token: tkn,
        email: eml,
      });
      setReservation(result);
      setEmail(eml);
      setToken(tkn);
      setMode('view');
    } catch (err: any) {
      setLookupError(err.message || 'Reservation not found');
    } finally {
      setLookupLoading(false);
    }
  };

  const startModify = () => {
    if (!reservation) return;
    // Build current ticket selections from reservation tickets
    const byZone = new Map<string, number>();
    for (const t of reservation.tickets) {
      byZone.set(t.zone_id, (byZone.get(t.zone_id) || 0) + 1);
    }
    setModifyTickets(
      Array.from(byZone.entries()).map(([zoneId, quantity]) => ({ zoneId, quantity }))
    );
    setMode('modify');
    setModifyError(null);
  };

  const handleModify = async () => {
    setModifyLoading(true);
    setModifyError(null);
    try {
      const activeTickets = modifyTickets.filter((t) => t.quantity > 0);
      const result = await api.patch<ReservationResponse>(`/reservations/${token}`, {
        email,
        tickets: activeTickets,
      });
      setReservation(result);
      setMode('view');
    } catch (err: any) {
      setModifyError(err.message || 'Failed to modify reservation');
    } finally {
      setModifyLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your reservation? This action cannot be undone.')) {
      return;
    }
    setCancelLoading(true);
    try {
      await api.del(`/reservations/${token}`, { email });
      setCancelled(true);
      setReservation(null);
    } catch (err: any) {
      alert(err.message || 'Failed to cancel reservation');
    } finally {
      setCancelLoading(false);
    }
  };

  // Cancelled state
  if (cancelled) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">&#10060;</div>
        <h1 className="text-3xl font-display text-white mb-2">Reservation Cancelled</h1>
        <p className="text-gray-400 mb-6">Your reservation has been cancelled and your seats have been released.</p>
        <button
          onClick={() => {
            setCancelled(false);
            setMode('lookup');
            setToken('');
            setEmail('');
          }}
          className="px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark"
        >
          Look Up Another Reservation
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-display text-white mb-2">Manage Reservation</h1>
      <p className="text-gray-400 mb-8">
        {mode === 'lookup'
          ? 'Enter your reservation token and email to access your booking.'
          : mode === 'modify'
          ? 'Update your ticket selections below.'
          : 'Your current reservation details.'}
      </p>

      {mode === 'lookup' && (
        <TokenLookup onLookup={handleLookup} loading={lookupLoading} error={lookupError} />
      )}

      {mode === 'view' && reservation && (
        <div>
          {reservation.status === 'cancelled' ? (
            <div className="p-4 bg-red-950/30 border border-red-800 rounded-lg mb-6">
              <p className="text-red-400 font-medium">This reservation has been cancelled.</p>
            </div>
          ) : (
            <div className="flex gap-3 mb-6">
              <button
                onClick={startModify}
                className="px-6 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark"
              >
                Modify Tickets
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelLoading}
                className="px-6 py-2 border border-red-700 text-red-400 font-semibold rounded-lg hover:bg-red-950/30 disabled:opacity-50"
              >
                {cancelLoading ? 'Cancelling...' : 'Cancel Reservation'}
              </button>
              <button
                onClick={() => {
                  setMode('lookup');
                  setReservation(null);
                }}
                className="px-6 py-2 border border-surface-lighter text-gray-400 rounded-lg hover:bg-surface-light"
              >
                Back
              </button>
            </div>
          )}
          <ReservationDetails reservation={reservation} />
        </div>
      )}

      {mode === 'modify' && reservation && concert && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ZoneSelector
              zones={concert.zones}
              selections={modifyTickets}
              onChange={setModifyTickets}
            />
            {modifyError && (
              <div className="mt-4 p-3 bg-red-950/30 border border-red-800 rounded-lg">
                <p className="text-red-400 text-sm">{modifyError}</p>
              </div>
            )}
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleModify}
                disabled={modifyLoading || modifyTickets.filter((t) => t.quantity > 0).length === 0}
                className="px-6 py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark disabled:opacity-50"
              >
                {modifyLoading ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                onClick={() => setMode('view')}
                className="px-6 py-3 border border-surface-lighter text-gray-400 rounded-lg hover:bg-surface-light"
              >
                Cancel
              </button>
            </div>
          </div>
          <div>
            <OrderSummary
              pricing={calculateDiscounts(
                modifyTickets.filter((t) => t.quantity > 0),
                concert.zones,
                new Date() < new Date(concert.early_bird_deadline),
                reservation.promo_discount > 0 ? 5 : null
              )}
              tickets={modifyTickets.filter((t) => t.quantity > 0)}
              zones={concert.zones}
              isEarlyBird={new Date() < new Date(concert.early_bird_deadline)}
              hasPromo={reservation.promo_discount > 0}
            />
          </div>
        </div>
      )}
    </div>
  );
}
