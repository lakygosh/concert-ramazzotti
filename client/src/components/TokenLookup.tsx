import { useState } from 'react';

interface Props {
  onLookup: (token: string, email: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export default function TokenLookup({ onLookup, loading, error }: Props) {
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (token.trim() && email.trim()) {
      onLookup(token.trim(), email.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Reservation Token <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Enter your reservation token"
          className="w-full px-3 py-2 bg-surface border border-surface-lighter rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Email <span className="text-red-400">*</span>
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="w-full px-3 py-2 bg-surface border border-surface-lighter rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      {error && (
        <div className="p-3 bg-red-950/30 border border-red-800 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}
      <button
        type="submit"
        disabled={loading || !token.trim() || !email.trim()}
        className="w-full py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Looking up...' : 'Find Reservation'}
      </button>
    </form>
  );
}
