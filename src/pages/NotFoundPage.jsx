import { Link } from "react-router-dom";
import { Helmet } from "../components/Helmet";

const popularLinks = [
  { label: "Car News", path: "/cars/news" },
  { label: "Bike News", path: "/bikes/news" },
  { label: "EV Cars", path: "/ev/cars" },
  { label: "Buying Guide", path: "/buying-guide" },
  { label: "Car Reviews", path: "/cars/reviews" },
  { label: "Motorsport", path: "/cars/news" },
];

export default function NotFoundPage() {
  return (
    <>
      <Helmet
        title="Page Not Found (404) - AutoBeat.in"
        description="The page you are looking for could not be found. Browse our latest automotive news, reviews, and buying guides."
        noindex={true}
      />
      <main
        className="mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8"
        aria-label="Page not found"
      >
        {/* 404 Visual */}
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-blue-50">
          <svg
            className="h-12 w-12 text-blue-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
          Error 404
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Page Not Found
        </h1>
        <p className="mt-4 max-w-md text-base text-gray-600">
          Sorry — we couldn't find the page you're looking for. It may have been moved, deleted,
          or the URL might be incorrect.
        </p>

        {/* Primary CTA */}
        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
          <Link
            to="/"
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Go to Homepage
          </Link>
          <Link
            to="/contact"
            className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Report a Broken Link
          </Link>
        </div>

        {/* Popular Categories */}
        <div className="mt-14 w-full max-w-xl">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            Browse Popular Categories
          </h2>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {popularLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
