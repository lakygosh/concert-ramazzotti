import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { ConcertDetail } from '@concert/shared';

const CONCERT_ID = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

export default function LandingPage() {
  const [concert, setConcert] = useState<ConcertDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<ConcertDetail>(`/concerts/${CONCERT_ID}`)
      .then(setConcert)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!concert) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-red-400">Failed to load concert information.</div>
      </div>
    );
  }

  const concertDate = new Date(concert.date);
  const earlyBirdEnd = new Date(concert.early_bird_deadline);
  const isEarlyBird = new Date() < earlyBirdEnd;
  const totalAvailable = concert.zones.reduce((sum, z) => sum + z.available_seats, 0);

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-purple-950 via-surface to-surface py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-primary-light uppercase tracking-widest text-sm mb-4">Live in Concert</p>
          <h1 className="font-display text-5xl md:text-7xl text-white mb-4">
            Eros Ramazzotti
          </h1>
          <p className="text-2xl md:text-3xl text-primary-light font-light mb-8">
            Battito Infinito World Tour
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-gray-300 mb-10">
            <div className="flex items-center gap-2">
              <span className="text-primary-light">&#128205;</span>
              <span>{concert.venue}, {concert.city}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-primary-light">&#128197;</span>
              <span>{concertDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-primary-light">&#128336;</span>
              <span>{concertDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>

          {isEarlyBird && (
            <div className="inline-block bg-accent/20 border border-accent rounded-full px-6 py-2 text-accent font-medium mb-8">
              Early Bird Discount — 10% off until {earlyBirdEnd.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
          )}

          <div className="mb-8">
            <Link
              to="/reserve"
              className="inline-block bg-primary hover:bg-primary-dark text-white font-bold text-lg px-10 py-4 rounded-xl transition-colors no-underline shadow-lg shadow-primary/30"
            >
              Reserve Your Tickets
            </Link>
          </div>
          <p className="text-gray-400 text-sm">{totalAvailable} seats remaining</p>
        </div>
      </section>

      {/* About */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-display text-white mb-6">About the Concert</h2>
        <p className="text-gray-300 leading-relaxed text-lg">{concert.description}</p>
      </section>

      {/* Zones */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <h2 className="text-3xl font-display text-white mb-6">Seating & Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {concert.zones.map((zone) => (
            <div
              key={zone.id}
              className="p-6 bg-surface-light border border-surface-lighter rounded-xl"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-semibold text-white">{zone.name}</h3>
                <span className="text-2xl font-bold text-accent">
                  {zone.price.toLocaleString()} <span className="text-sm text-gray-400">RSD</span>
                </span>
              </div>
              <div className="flex justify-between text-sm text-gray-400">
                <span>per ticket</span>
                <span>{zone.available_seats} / {zone.total_seats} available</span>
              </div>
              {zone.available_seats === 0 && (
                <div className="mt-2 text-red-400 text-sm font-medium">Sold Out</div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 p-4 bg-surface-light border border-surface-lighter rounded-lg text-sm text-gray-400">
          <p className="font-medium text-gray-300 mb-1">Discount Information:</p>
          <ul className="list-disc ml-5 space-y-1">
            <li>Every 5th ticket in the same zone is 50% off</li>
            {isEarlyBird && <li>Early bird: 10% off the total (valid until {earlyBirdEnd.toLocaleDateString()})</li>}
            <li>Share your promo code after booking — your friend gets 5% off!</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
