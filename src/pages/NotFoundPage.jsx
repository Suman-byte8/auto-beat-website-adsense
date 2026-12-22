import { Link } from "react-router-dom";
import { Helmet } from "../components/Helmet";
import { getRecentPosts } from "../config/blogData";
import { categories } from "../config/taxonomy";
import BlogCard from "../components/BlogCard";

export default function NotFoundPage() {
  const latest = getRecentPosts(null, 3);

  return (
    <>
      <Helmet
        title="Page Not Found (404)"
        description="The page you are looking for could not be found. Browse our latest automotive news, reviews, and buying guides."
        noindex={true}
      />
      <section className="relative overflow-hidden bg-ink-950" aria-label="Page not found">
        <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[50rem] -translate-x-1/2 rounded-full bg-brand-600/25 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 sm:py-32">
          <p className="font-display text-8xl font-extrabold text-transparent [-webkit-text-stroke:2px_rgba(255,255,255,0.25)] sm:text-9xl">404</p>
          <h1 className="mt-6 font-display text-4xl font-extrabold text-white sm:text-5xl">Wrong turn.</h1>
          <p className="mx-auto mt-4 max-w-md text-lg text-ink-300">
            We couldn't find that page. It may have moved, or the address may be mistyped.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink-950 transition-colors hover:bg-brand-50">
              Go to homepage
            </Link>
            <Link to="/contact" className="rounded-full px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/10">
              Report a broken link
            </Link>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-2">
            {categories.slice(0, 8).map((c) => (
              <Link key={c.id} to={c.path} className="rounded-full bg-white/5 px-4 py-2 text-sm font-medium text-white/80 ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:text-white">
                {c.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {latest.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="mb-8 font-display text-2xl font-extrabold text-ink-950">Latest stories</h2>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((post) => <BlogCard key={post.slug} post={post} showExcerpt={false} />)}
          </div>
        </section>
      )}
    </>
  );
}
