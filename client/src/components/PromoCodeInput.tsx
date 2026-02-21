import { useState } from 'react';
import { api } from '../api/client';
import type { ValidatePromoResponse } from '@concert/shared';

interface Props {
  concertId: string;
  onValidated: (discountPct: number | null, code: string | null) => void;
}

export default function PromoCodeInput({ concertId, onValidated }: Props) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'valid' | 'invalid'>('idle');
  const [appliedCode, setAppliedCode] = useState('');

  const handleApply = async () => {
    if (!code.trim()) return;
    setStatus('loading');
    try {
      const result = await api.post<ValidatePromoResponse>('/promo-codes/validate', {
        code: code.trim().toUpperCase(),
        concertId,
      });
      if (result.valid) {
        setStatus('valid');
        setAppliedCode(code.trim().toUpperCase());
        onValidated(result.discountPct, code.trim().toUpperCase());
      } else {
        setStatus('invalid');
        onValidated(null, null);
      }
    } catch {
      setStatus('invalid');
      onValidated(null, null);
    }
  };

  const handleRemove = () => {
    setCode('');
    setAppliedCode('');
    setStatus('idle');
    onValidated(null, null);
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-white mb-2">Promo Code</h3>
      {status === 'valid' ? (
        <div className="flex items-center gap-3 p-3 bg-green-950/30 border border-green-800 rounded-lg">
          <span className="text-green-400 text-lg">&#10003;</span>
          <span className="text-green-300 font-medium">{appliedCode}</span>
          <span className="text-green-400 text-sm">5% discount applied</span>
          <button
            type="button"
            onClick={handleRemove}
            className="ml-auto text-gray-400 hover:text-white text-sm"
          >
            Remove
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              if (status === 'invalid') setStatus('idle');
            }}
            placeholder="Enter promo code"
            maxLength={8}
            className={`flex-1 px-3 py-2 bg-surface border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary uppercase ${
              status === 'invalid' ? 'border-red-500' : 'border-surface-lighter'
            }`}
          />
          <button
            type="button"
            onClick={handleApply}
            disabled={status === 'loading' || !code.trim()}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === 'loading' ? '...' : 'Apply'}
          </button>
        </div>
      )}
      {status === 'invalid' && (
        <p className="text-red-400 text-xs mt-1">Invalid or expired promo code</p>
      )}
    </div>
  );
}
