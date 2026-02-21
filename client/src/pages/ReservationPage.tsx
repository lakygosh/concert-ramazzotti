import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { ConcertDetail, TicketSelection, ReservationResponse } from '@concert/shared';
import { calculateDiscounts } from '../utils/discountCalc';
import ZoneSelector from '../components/ZoneSelector';
import CustomerForm from '../components/CustomerForm';
import PromoCodeInput from '../components/PromoCodeInput';
import OrderSummary from '../components/OrderSummary';

const CONCERT_ID = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

interface FormData {
  firstName: string;
  lastName: string;
  company: string;
  addressLine1: string;
  addressLine2: string;
  postalCode: string;
  city: string;
  country: string;
  email: string;
  confirmEmail: string;
}

const emptyForm: FormData = {
  firstName: '',
  lastName: '',
  company: '',
  addressLine1: '',
  addressLine2: '',
  postalCode: '',
  city: '',
  country: '',
  email: '',
  confirmEmail: '',
};

export default function ReservationPage() {
  const navigate = useNavigate();
  const [concert, setConcert] = useState<ConcertDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tickets, setTickets] = useState<TicketSelection[]>([]);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [promoDiscountPct, setPromoDiscountPct] = useState<number | null>(null);
  const [promoCode, setPromoCode] = useState<string>('');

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

  const isEarlyBird = new Date() < new Date(concert.early_bird_deadline);
  const activeTickets = tickets.filter((t) => t.quantity > 0);
  const pricing = calculateDiscounts(activeTickets, concert.zones, isEarlyBird, promoDiscountPct);

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof FormData, string>> = {};
    if (!form.firstName.trim()) errors.firstName = 'Required';
    if (!form.lastName.trim()) errors.lastName = 'Required';
    if (!form.addressLine1.trim()) errors.addressLine1 = 'Required';
    if (!form.postalCode.trim()) errors.postalCode = 'Required';
    if (!form.city.trim()) errors.city = 'Required';
    if (!form.country.trim()) errors.country = 'Required';
    if (!form.email.trim()) errors.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Invalid email';
    if (!form.confirmEmail.trim()) errors.confirmEmail = 'Required';
    else if (form.email !== form.confirmEmail) errors.confirmEmail = 'Emails do not match';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    setError(null);
    if (activeTickets.length === 0) {
      setError('Please select at least one ticket.');
      return;
    }
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const result = await api.post<ReservationResponse>('/reservations', {
        concertId: CONCERT_ID,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        company: form.company.trim() || undefined,
        addressLine1: form.addressLine1.trim(),
        addressLine2: form.addressLine2.trim() || undefined,
        postalCode: form.postalCode.trim(),
        city: form.city.trim(),
        country: form.country.trim(),
        email: form.email.trim(),
        confirmEmail: form.confirmEmail.trim(),
        tickets: activeTickets,
        promoCode: promoCode || undefined,
      });
      sessionStorage.setItem(`reservation_${result.token}`, JSON.stringify(result));
      navigate(`/confirmation/${result.token}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create reservation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-display text-white mb-2">Reserve Tickets</h1>
      <p className="text-gray-400 mb-8">{concert.title}</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Form */}
        <div className="lg:col-span-2 space-y-8">
          <ZoneSelector zones={concert.zones} selections={tickets} onChange={setTickets} />
          <CustomerForm data={form} onChange={setForm} errors={formErrors} />
          <PromoCodeInput
            concertId={CONCERT_ID}
            onValidated={(pct, code) => {
              setPromoDiscountPct(pct);
              setPromoCode(code || '');
            }}
          />
        </div>

        {/* Right: Summary */}
        <div className="space-y-6">
          <div className="sticky top-6">
            <OrderSummary
              pricing={pricing}
              tickets={activeTickets}
              zones={concert.zones}
              isEarlyBird={isEarlyBird}
              hasPromo={promoDiscountPct !== null}
            />

            {error && (
              <div className="mt-4 p-3 bg-red-950/30 border border-red-800 rounded-lg">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={submitting || activeTickets.length === 0}
              className="w-full mt-4 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Processing...' : 'Confirm Reservation'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
