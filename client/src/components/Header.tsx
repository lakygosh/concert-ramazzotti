import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header className="bg-surface-light border-b border-surface-lighter">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-white no-underline hover:text-primary-light">
          Battito Infinito Tour
        </Link>
        <nav className="flex gap-6 text-sm">
          <Link to="/" className="text-gray-300 hover:text-white no-underline">Home</Link>
          <Link to="/reserve" className="text-gray-300 hover:text-white no-underline">Tickets</Link>
          <Link to="/manage" className="text-gray-300 hover:text-white no-underline">My Reservation</Link>
        </nav>
      </div>
    </header>
  );
}
