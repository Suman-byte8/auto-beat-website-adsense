import { useLocation, useSearchParams, Link } from "react-router-dom";
import { Helmet } from "../components/Helmet";
import JsonLd from "../components/JsonLd";
import BlogCard from "../components/BlogCard";
import Breadcrumbs from "../components/Breadcrumbs";
import Pagination from "../components/Pagination";
import { AdGroup } from "../components/AdUnit";
import { listingAdLayout } from "../config/adsConfig";
import { getPostsByCategory, getRecentPosts, countByCategory } from "../config/blogData";
import { getCategoryByPath, getSection, categoriesOfSection, standaloneCategories, sections, toneOf } from "../config/taxonomy";
import { getCategoryMetadata, generateBreadcrumbSchema, generateCollectionPageSchema } from "../services/seoService";
import categoryIntros from "../config/categoryIntros";
import NotFoundPage from "./NotFoundPage";

const PER_PAGE = 12;

export default function BlogListPage() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const category = getCategoryByPath(pathname);
  if (!category) return <NotFoundPage />;

  const requested = parseInt(searchParams.get("page") || "1", 10);
  const { posts, total, totalPages, page } = getPostsByCategory(category.id, requested, PER_PAGE);
  const section = getSection(category.section);
  const siblings = section ? categoriesOfSection(section.id) : standaloneCategories;
  const intro = categoryIntros[category.id] || null;
  const meta = getCategoryMetadata(category.id);
  const counts = countByCategory();
  const elsewhere = getRecentPosts(null, 12).filter((p) => p.category !== category.id).slice(0, 5);

  const breadcrumbs = [{ label: "Home", path: "/" }];
  if (section) breadcrumbs.push({ label: section.label, path: section.path });
  breadcrumbs.push({ label: category.label, path: "" });

  const [lead, ...rest] = posts;
  const showLead = page === 1 && lead;
  const gridPosts = showLead ? rest : posts;

  return (
    <>
      <Helmet title={meta.title} description={meta.description} keywords={meta.keywords} />
      <JsonLd schemas={[generateBreadcrumbSchema(breadcrumbs), generateCollectionPageSchema(category, total)]} />

      {/* Category header */}
      <header className="relative overflow-hidden border-b border-ink-100 bg-gradient-to-b from-ink-50 to-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Breadcrumbs items={breadcrumbs} />
          <div className="mt-6 max-w-3xl">
            <p className={`flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] ${toneOf(category.id).text}`}>
              <span className={`h-1.5 w-6 rounded-full ${toneOf(category.id).bg}`} aria-hidden />
              {section ? section.label : "AutoBeat Guides"}
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold text-ink-950 sm:text-5xl">{category.label}</h1>
            {intro ? (
              <>
                <p className="mt-5 text-lg leading-relaxed text-ink-700">{intro.intro}</p>
                {intro.detail && <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-500">{intro.detail}</p>}
              </>
            ) : (
              <p className="mt-5 text-lg leading-relaxed text-ink-700">{category.description}.</p>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            {siblings.map((c) => (
              <Link
                key={c.id}
                to={c.path}
                aria-current={c.id === category.id ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  c.id === category.id ? "bg-ink-950 text-white" : "bg-white text-ink-700 ring-1 ring-ink-100 hover:ring-brand-200 hover:text-brand-700"
                }`}
              >
                {c.navLabel}
              </Link>
            ))}
            <span className="ml-auto text-sm text-ink-500">
              {total} {total === 1 ? "article" : "articles"}
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Main column */}
          <div className="lg:col-span-8">
            {posts.length > 0 ? (
              <>
                {showLead && (
                  <div className="mb-12">
                    <BlogCard post={lead} variant="hero" eager headingLevel="h2" />
                  </div>
                )}
                <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2">
                  {gridPosts.map((post) => (
                    <BlogCard key={post.slug} post={post} headingLevel="h2" />
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-ink-200 bg-ink-50/50 px-8 py-16 text-center">
                <h2 className="font-display text-xl font-bold text-ink-950">No articles here yet</h2>
                <p className="mt-2 text-ink-600">New {category.label.toLowerCase()} stories are on the way. Check back soon.</p>
                <Link to="/" className="mt-6 inline-flex rounded-full bg-ink-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                  Back to the homepage
                </Link>
              </div>
            )}

            {/* Ad: Mid-content — only alongside real articles, never on an empty listing */}
            {posts.length > 0 && (
              <div className="my-12">
                <AdGroup adIds={[listingAdLayout[4], listingAdLayout[5], listingAdLayout[6]]} />
              </div>
            )}

            <Pagination currentPage={page} totalPages={totalPages} basePath={category.path} />
          </div>

          {/* Sidebar */}
          <aside className="space-y-10 lg:col-span-4">
            {/* Ad: Skyscraper (desktop) */}
            {posts.length > 0 && <AdGroup adIds={[listingAdLayout[3]]} />}

            {elsewhere.length > 0 && (
              <div>
                <p className="mb-5 border-b border-ink-100 pb-3 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-400">Elsewhere on AutoBeat</p>
                <div className="space-y-5">
                  {elsewhere.map((post) => (
                    <BlogCard key={post.slug} post={post} variant="compact" />
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-ink-50/70 p-6 ring-1 ring-ink-100">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-400">Browse categories</p>
              <div className="mt-4 space-y-5">
                {[...sections.map((s) => ({ title: s.label, items: categoriesOfSection(s.id) })), { title: "Guides", items: standaloneCategories }].map((group) => (
                  <div key={group.title}>
                    <p className="font-display text-sm font-bold text-ink-950">{group.title}</p>
                    <ul className="mt-2 space-y-0.5">
                      {group.items.map((c) => (
                        <li key={c.id}>
                          <Link
                            to={c.path}
                            className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-sm transition-colors ${
                              c.id === category.id ? "bg-white font-semibold text-brand-700 shadow-sm" : "text-ink-600 hover:bg-white hover:text-ink-950"
                            }`}
                          >
                            {c.label}
                            <span className="text-xs text-ink-400">{counts[c.id]}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Ad: Footer */}
        {posts.length > 0 && (
          <div className="mt-14">
            <AdGroup adIds={[listingAdLayout[7]]} />
          </div>
        )}
      </div>
    </>
  );
}
