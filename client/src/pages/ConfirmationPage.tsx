import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import type { ReservationResponse } from '@concert/shared';
import ReservationDetails from '../components/ReservationDetails';

export default function ConfirmationPage() {
  const { token } = useParams<{ token: string }>();
  const [reservation, setReservation] = useState<ReservationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'token' | 'promo' | null>(null);

  useEffect(() => {
    if (!token) return;
    // We need the email to look up. For the confirmation page right after creation,
    // we store it in sessionStorage during the reservation flow.
    // But since we just navigated here, let's try a direct lookup by token.
    // The backend lookup endpoint requires email, so we'll use a different approach:
    // After creating the reservation, we store the response in sessionStorage.
    const stored = sessionStorage.getItem(`reservation_${token}`);
    if (stored) {
      try {
        setReservation(JSON.parse(stored));
        setLoading(false);
        return;
      } catch {}
    }
    setError('Reservation data not found. Please use "My Reservation" to look up your booking.');
    setLoading(false);
  }, [token]);

  const copyToClipboard = async (text: string, type: 'token' | 'promo') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    } catch {}
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-red-400 mb-4">{error}</p>
        <Link to="/manage" className="text-primary-light hover:text-primary">
          Go to My Reservation
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* Success banner */}
      <div className="text-center mb-8">
        <div className="text-5xl mb-4">&#127881;</div>
        <h1 className="text-3xl font-display text-white mb-2">Reservation Confirmed!</h1>
        <p className="text-gray-400">Your tickets have been reserved successfully.</p>
      </div>

      {/* Token - IMPORTANT */}
      <div className="p-6 bg-amber-950/30 border-2 border-accent rounded-xl mb-6">
        <h3 className="text-sm font-semibold text-accent uppercase tracking-wide mb-2">
          Your Reservation Token — Save This!
        </h3>
        <div className="flex items-center gap-3">
          <code className="flex-1 text-lg text-white font-mono bg-surface p-3 rounded break-all">
            {reservation.token}
          </code>
          <button
            onClick={() => copyToClipboard(reservation.token, 'token')}
            className="px-4 py-2 bg-accent text-black font-semibold rounded-lg hover:bg-amber-400 shrink-0"
          >
            {copied === 'token' ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <p className="text-amber-200/70 text-xs mt-2">
          You need this token + your email to view, modify, or cancel your reservation.
        </p>
      </div>

      {/* Promo code */}
      {reservation.promo_code && (
        <div className="p-6 bg-purple-950/30 border border-primary rounded-xl mb-6">
          <h3 className="text-sm font-semibold text-primary-light uppercase tracking-wide mb-2">
            Your Promo Code — Share with a Friend!
          </h3>
          <div className="flex items-center gap-3">
            <code className="flex-1 text-2xl text-white font-mono bg-surface p-3 rounded text-center tracking-widest">
              {reservation.promo_code}
            </code>
            <button
              onClick={() => copyToClipboard(reservation.promo_code!, 'promo')}
              className="px-4 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark shrink-0"
            >
              {copied === 'promo' ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="text-purple-300/70 text-xs mt-2">
            Your friend gets 5% off their reservation. When they use it, you earn a gift!
          </p>
        </div>
      )}

      {/* Reservation details */}
      <ReservationDetails reservation={reservation} />

      {/* Actions */}
      <div className="flex gap-4 mt-8 justify-center">
        <Link
          to="/"
          className="px-6 py-3 border border-surface-lighter text-gray-300 rounded-lg hover:bg-surface-light no-underline"
        >
          Back to Home
        </Link>
        <Link
          to="/manage"
          className="px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark no-underline"
        >
          Manage Reservation
        </Link>
      </div>
    </div>
  );
}
