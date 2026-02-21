import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <h1 className="text-6xl font-display text-white mb-4">404</h1>
      <p className="text-gray-400 mb-6">The page you're looking for doesn't exist.</p>
      <Link
        to="/"
        className="inline-block px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark no-underline"
      >
        Back to Home
      </Link>
    </div>
  );
}
