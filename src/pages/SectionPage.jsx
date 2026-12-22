import { Fragment } from "react";
import { useLocation, Link } from "react-router-dom";
import { Helmet } from "../components/Helmet";
import JsonLd from "../components/JsonLd";
import BlogCard from "../components/BlogCard";
import Breadcrumbs from "../components/Breadcrumbs";
import SectionHeading from "../components/SectionHeading";
import { AdGroup } from "../components/AdUnit";
import { listingAdLayout } from "../config/adsConfig";
import { getLatestInCategories, countByCategory } from "../config/blogData";
import { getSectionByPath, categoriesOfSection } from "../config/taxonomy";
import { generateBreadcrumbSchema, generateCollectionPageSchema } from "../services/seoService";
import NotFoundPage from "./NotFoundPage";

const PER_CATEGORY = 6;

// Hub page for a section (/cars, /bikes, /ev): lead stories, then the newest
// posts of each of its categories.
export default function SectionPage() {
  const { pathname } = useLocation();
  const section = getSectionByPath(pathname);
  if (!section) return <NotFoundPage />;

  const cats = categoriesOfSection(section.id);
  const counts = countByCategory();
  const total = cats.reduce((n, c) => n + counts[c.id], 0);
  const [lead, ...side] = getLatestInCategories(section.categories, 3);
  const blocks = cats
    .map((c) => ({ category: c, posts: getLatestInCategories([c.id], PER_CATEGORY) }))
    .filter((b) => b.posts.length > 0);

  const breadcrumbs = [{ label: "Home", path: "/" }, { label: section.label, path: "" }];

  return (
    <>
      <Helmet title={section.seo.title} description={section.seo.description} keywords={section.seo.keywords} />
      <JsonLd
        schemas={[
          generateBreadcrumbSchema(breadcrumbs),
          generateCollectionPageSchema({ label: section.label, description: section.seo.description, path: section.path }, total),
        ]}
      />

      {/* Section header */}
      <header className="relative overflow-hidden bg-ink-950">
        <div className="pointer-events-none absolute -top-32 right-0 h-96 w-[40rem] rounded-full bg-brand-600/25 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          <Breadcrumbs items={breadcrumbs} onDark />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-display text-5xl font-extrabold text-white sm:text-6xl">{section.label}</h1>
              <p className="mt-4 text-lg leading-relaxed text-ink-300">{section.tagline}</p>
            </div>
            <p className="text-sm text-ink-400">{total} {total === 1 ? "story" : "stories"}</p>
          </div>
          <nav className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" aria-label={`${section.label} categories`}>
            {cats.map((c) => (
              <Link key={c.id} to={c.path} className="flex shrink-0 items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-sm font-semibold text-white/80 ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:text-white">
                {c.label}
                <span className="rounded-full bg-white/10 px-1.5 text-[0.65rem] text-white/60">{counts[c.id]}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {lead ? (
          <section className="grid gap-6 pt-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <BlogCard post={lead} variant="hero" eager headingLevel="h2" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
              {side.map((post) => (
                <BlogCard key={post.slug} post={post} variant="overlay" headingLevel="h2" />
              ))}
            </div>
          </section>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-ink-200 bg-ink-50/50 px-8 py-16 text-center">
            <h2 className="font-display text-xl font-bold text-ink-950">No {section.label.toLowerCase()} stories yet</h2>
            <p className="mt-2 text-ink-600">New coverage is on the way. Check back soon.</p>
          </div>
        )}

        {blocks.map(({ category, posts }, i) => (
          <Fragment key={category.id}>
            <section className="pt-16">
              <SectionHeading title={category.label} href={category.path} />
              <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <BlogCard key={post.slug} post={post} />
                ))}
              </div>
            </section>

            {/* Ad: Mid-content, after the second category block (when more follow) */}
            {i === 1 && blocks.length > 2 && (
              <div className="pt-14">
                <AdGroup adIds={[listingAdLayout[4], listingAdLayout[5], listingAdLayout[6]]} />
              </div>
            )}
          </Fragment>
        ))}

        {/* Ad: Footer */}
        {blocks.length > 0 && (
          <div className="py-14">
            <AdGroup adIds={[listingAdLayout[7]]} />
          </div>
        )}
        {blocks.length === 0 && <div className="pb-16" />}
      </div>
    </>
  );
}
