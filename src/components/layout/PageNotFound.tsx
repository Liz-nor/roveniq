import { Link } from '@tanstack/react-router';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <img
        className="mx-auto opacity-40 relative"
        src={`${import.meta.env.BASE_URL}images/roveniq-404.webp`}
        alt="Page not found illustration"
      />
      <div className="absolute text-center top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <h1 className="text-2xl font-bold mb-4">Page Not Found</h1>
        <p className="text-center mb-6">
          The page you are looking for does not exist.
        </p>
        <Link to="/" className="text-blue-500 underline">
          Go back home
        </Link>
      </div>
    </main>
  );
}
