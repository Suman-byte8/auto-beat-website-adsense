import { Link } from "react-router-dom";
import { Helmet } from "../components/Helmet";
import JsonLd from "../components/JsonLd";
import BlogCard from "../components/BlogCard";
import SectionHeading from "../components/SectionHeading";
import { AdGroup } from "../components/AdUnit";
import { homepageAdLayout } from "../config/adsConfig";
import { getRecentPosts, getFeaturedPosts, getLatestInCategories, countByCategory } from "../config/blogData";
import { homeRails, categories, getCategory, toneOf } from "../config/taxonomy";
import { generateOrganizationSchema, generateWebsiteSchema } from "../services/seoService";
import { ArrowRightIcon } from "../components/Icons";

const RAIL_SIZE = 6;

function RailChips({ ids, onDark }) {
  if (ids.length < 2) return null;
  return (
    <div className="hidden flex-wrap gap-1.5 md:flex">
      {ids.map((id) => {
        const c = getCategory(id);
        return (
          <Link
            key={id}
            to={c.path}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              onDark ? "bg-white/5 text-white/70 ring-1 ring-white/10 hover:bg-white/10 hover:text-white" : "bg-ink-50 text-ink-600 hover:bg-brand-50 hover:text-brand-700"
            }`}
          >
            {c.navLabel}
          </Link>
        );
      })}
    </div>
  );
}

function Rail({ rail, posts, layout }) {
  const onDark = Boolean(rail.dark);
  const [lead, ...rest] = posts;

  const body =
    layout === "lead" ? (
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {onDark ? <BlogCard post={lead} variant="overlay" /> : <BlogCard post={lead} />}
        </div>
        <div className={`space-y-6 lg:col-span-5 ${onDark ? "" : "lg:border-l lg:border-ink-100 lg:pl-8"}`}>
          {rest.map((post) => (
            <BlogCard key={post.slug} post={post} variant="horizontal" showExcerpt={false} onDark={onDark} />
          ))}
        </div>
      </div>
    ) : (
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} onDark={onDark} />
        ))}
      </div>
    );

  return (
    <section className={onDark ? "bg-ink-950 py-16 sm:py-20" : "py-14 sm:py-16"}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title={rail.title} href={rail.path} onDark={onDark}>
          <RailChips ids={rail.categories} onDark={onDark} />
        </SectionHeading>
        {body}
      </div>
    </section>
  );
}

export default function HomePage() {
  const latest = getRecentPosts(null, 13);
  const [hero, ...afterHero] = latest;
  const sideHeroes = afterHero.slice(0, 2);
  const topStories = afterHero.slice(2, 6);
  const latestList = afterHero.slice(6, 12);
  const picks = getFeaturedPosts(5);
  const counts = countByCategory();

  const rails = homeRails
    .map((rail) => ({ rail, posts: getLatestInCategories(rail.categories, RAIL_SIZE) }))
    .filter(({ posts }) => posts.length > 0);

  return (
    <>
      <Helmet
        title="Automotive News, Reviews & Guides"
        description="Your daily source for automotive news, in-depth reviews, buying guides, and motorsport coverage."
        ogImage="https://autobeat.in/images/og-default.jpg"
        keywords="automotive news, car reviews, bike news, EV news, car prices, buying guides, motorsport"
      />
      <JsonLd schemas={[generateOrganizationSchema(), generateWebsiteSchema()]} />

      {/* Masthead + lead stories */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-brand-600">Today on AutoBeat</p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold text-ink-950 sm:text-4xl">
              Latest Automotive News, Reviews &amp; Guides
            </h1>
          </div>
          <div className="no-scrollbar -mx-4 flex w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 sm:mx-0 sm:w-auto sm:px-0">
            {["cars-news", "bikes-news", "ev-cars", "cars-reviews", "buying-guide"].map((id) => (
              <Link key={id} to={getCategory(id).path} className="shrink-0 rounded-full border border-ink-100 px-3.5 py-1.5 text-xs font-semibold text-ink-700 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700">
                {getCategory(id).label}
              </Link>
            ))}
          </div>
        </div>

        {hero ? (
          <>
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <BlogCard post={hero} variant="hero" eager headingLevel="h2" />
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
                {sideHeroes.map((post) => (
                  <BlogCard key={post.slug} post={post} variant="overlay" headingLevel="h2" />
                ))}
              </div>
            </div>

            {topStories.length > 0 && (
              <div className="mt-10 grid gap-x-6 gap-y-10 border-t border-ink-100 pt-10 sm:grid-cols-2 lg:grid-cols-4">
                {topStories.map((post) => (
                  <BlogCard key={post.slug} post={post} showExcerpt={false} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="rounded-3xl bg-gradient-to-br from-ink-950 to-ink-800 px-8 py-20 text-center">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-brand-300">Coming up</p>
            <p className="mx-auto mt-3 max-w-xl font-display text-3xl font-extrabold text-white">Fresh stories are on their way.</p>
            <p className="mx-auto mt-3 max-w-md text-ink-300">Our newsroom publishes new car, bike and EV coverage every day. Check back shortly.</p>
          </div>
        )}
      </section>

      {/* Ad: Banner (desktop) + Mobile Banner */}
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <AdGroup adIds={[homepageAdLayout[0], homepageAdLayout[1]]} />
      </div>

      {/* Latest news + sidebar */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SectionHeading title="Latest stories" eyebrow="Just in" />
            {latestList.length > 0 ? (
              <div className="space-y-8">
                {latestList.map((post) => (
                  <BlogCard key={post.slug} post={post} variant="horizontal" />
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-500">More stories will appear here as they are published.</p>
            )}
          </div>

          <aside className="space-y-10 lg:col-span-4">
            {/* Ad: Rectangle */}
            <AdGroup adIds={[homepageAdLayout[2]]} />

            {picks.length > 0 && (
              <div className="rounded-2xl bg-ink-50/70 p-6 ring-1 ring-ink-100">
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-brand-600">Editor's picks</p>
                <h2 className="mt-1 font-display text-xl font-extrabold text-ink-950">Worth your time</h2>
                <div className="mt-6 space-y-6">
                  {picks.map((post, i) => (
                    <BlogCard key={post.slug} post={post} variant="numbered" index={i + 1} />
                  ))}
                </div>
              </div>
            )}

            {/* Ad: Skyscraper (desktop) */}
            <AdGroup adIds={[homepageAdLayout[3]]} />
          </aside>
        </div>
      </section>

      {/* One rail per section: the newest posts in each */}
      <div className="border-t border-ink-100">
        {rails.map(({ rail, posts }, i) => (
          <div key={rail.id} className={!rail.dark && i > 0 && !rails[i - 1].rail.dark ? "border-t border-ink-100" : ""}>
            <Rail rail={rail} posts={posts} layout={i % 2 === 0 ? "lead" : "grid"} />
          </div>
        ))}
      </div>

      {/* Ad: Footer */}
      <div className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <AdGroup adIds={[homepageAdLayout[7]]} />
      </div>

      {/* Browse every category */}
      <section className="border-t border-ink-100 bg-ink-50/60 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading title="Explore AutoBeat" eyebrow="Every desk" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((c) => (
              <Link
                key={c.id}
                to={c.path}
                className="group flex flex-col justify-between rounded-2xl bg-white p-5 ring-1 ring-ink-100 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink-950/5 hover:ring-brand-200"
              >
                <span className={`h-1.5 w-8 rounded-full ${toneOf(c.id).bg}`} aria-hidden />
                <span className="mt-6 font-display text-base font-bold text-ink-950">{c.label}</span>
                <span className="mt-1 flex items-center justify-between text-xs text-ink-500">
                  {counts[c.id]} {counts[c.id] === 1 ? "story" : "stories"}
                  <ArrowRightIcon className="h-3.5 w-3.5 text-brand-600 opacity-0 transition-opacity group-hover:opacity-100" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
