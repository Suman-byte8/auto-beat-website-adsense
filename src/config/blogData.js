// ─── Content layer ─────────────────────────────────────────────────────────
// Every page reads posts through the functions exported here, never by
// importing post files directly. Posts come from three places:
//
//   1. Supabase: published posts the n8n workflow wrote, downloaded at build
//      time by scripts/fetch-posts.mjs (see supabase/README.md)
//   2. One JSON file per post under content/posts/ (same shape; see the
//      README in that folder for the schema)
//   3. JS modules under config/blogs/ (the hand-written archive)
//
// All are normalised to the same shape and sorted newest first, once.
import { categories, categoryById, sectionById } from "./taxonomy";
import siteConfig from "./siteConfig";
import {
  DEFAULT_AUTHOR,
  AUTHOR_ARJUN,
  AUTHOR_PRIYA,
  AUTHOR_RAHUL,
  AUTHOR_SNEHA,
} from "./author";

// ─── Cars ──────────────────────────────────────────────────────────────────
import carNewsPosts    from "./blogs/cars/news.js";       // Cars > News
import carsReviewsPosts from "./blogs/cars/reviews.js";   // Cars > Reviews  (cars-only)
import carsPricesPosts from "./blogs/cars/prices.js";     // Cars > Prices
import carsComparePosts from "./blogs/cars/compare.js";   // Cars > Compare  (cars-only)

// ─── Bikes ─────────────────────────────────────────────────────────────────
import bikesNewsPosts   from "./blogs/bikes/news.js";     // Bikes > News    (legacy + news/bike-news merged in blogData)
import bikeNewsPosts    from "./blogs/news/bike-news.js"; // Bikes > News    (recent bike news)
import bikesReviewsPosts from "./blogs/bikes/reviews.js"; // Bikes > Reviews
import bikesPricesPosts from "./blogs/bikes/prices.js";   // Bikes > Prices
import bikesComparePosts from "./blogs/bikes/compare.js"; // Bikes > Compare (bikes-only, merges comparisons.js)

// ─── EV ────────────────────────────────────────────────────────────────────
import evCarsPosts  from "./blogs/ev/cars.js";            // EV > EV Cars
import evBikesPosts from "./blogs/ev/bikes.js";           // EV > EV Bikes

// ─── Standalone nav items ──────────────────────────────────────────────────
import buyingGuidePosts from "./blogs/guides/buying-guides.js"; // Buying Guide
import insurancePosts   from "./blogs/insurance/index.js";      // Insurance
import accessoriesPosts from "./blogs/guides/accessories.js";   // Accessories
import regionalPosts    from "./blogs/regional/index.js";       // Regional
import motorsportPosts  from "./blogs/motorsport/index.js";     // Motorsport (under Cars)

// ─── Monthly updates (posts span several categories; each sets its own `category`) ─
import october2026Posts from "./blogs/latest/october-2026.js";

const modulePosts = [
  ...carNewsPosts,
  ...carsReviewsPosts,
  ...carsPricesPosts,
  ...carsComparePosts,
  ...bikeNewsPosts,
  ...bikesNewsPosts,
  ...bikesReviewsPosts,
  ...bikesPricesPosts,
  ...bikesComparePosts,
  ...evCarsPosts,
  ...evBikesPosts,
  ...buyingGuidePosts,
  ...insurancePosts,
  ...accessoriesPosts,
  ...regionalPosts,
  ...motorsportPosts,
  ...october2026Posts,
];

// One JSON file per post. Resolved at build time by Vite, in both the browser
// bundle and the prerender (SSR) bundle; an empty folder simply adds nothing.
const filePosts = Object.values(
  import.meta.glob("../content/posts/*.json", { eager: true, import: "default" })
);

// Published posts from Supabase, downloaded before the build by
// scripts/fetch-posts.mjs into content/supabase/posts.json (git-ignored).
// When the file is absent the glob is empty, so builds without Supabase work.
const supabasePosts = Object.values(
  import.meta.glob("../content/supabase/*.json", { eager: true, import: "default" })
).flat();

// Supabase first: the newest source wins when slugs collide.
const jsonPosts = [...supabasePosts, ...filePosts];

// JSON posts name their author by key instead of embedding the whole object.
export const authorsByKey = {
  editorial: DEFAULT_AUTHOR,
  arjun: AUTHOR_ARJUN,
  priya: AUTHOR_PRIYA,
  rahul: AUTHOR_RAHUL,
  sneha: AUTHOR_SNEHA,
};

function resolveAuthor(author) {
  if (!author) return DEFAULT_AUTHOR;
  if (typeof author === "string") return authorsByKey[author] || { ...DEFAULT_AUTHOR, name: author };
  return author;
}

function timeOf(date) {
  const t = new Date(date).getTime();
  return Number.isNaN(t) ? 0 : t;
}

// Archive posts no longer ship their own photos: they all show the common
// placeholder. JSON posts may set `featuredImage`; without one they get it too.
function normalizePost(raw, { archive }) {
  const ownImage = !archive && raw.featuredImage;
  return {
    ...raw,
    id: raw.id || raw.slug,
    excerpt: raw.excerpt || "",
    content: raw.content || "",
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    sources: Array.isArray(raw.sources) ? raw.sources : [],
    author: resolveAuthor(raw.author),
    featuredImage: ownImage ? raw.featuredImage : siteConfig.defaultPostImage,
    featuredImageAlt: ownImage ? raw.featuredImageAlt || raw.title : raw.title,
  };
}

function buildIndex() {
  const seen = new Set();
  const posts = [];
  // JSON posts come first so an automated update can supersede an archive post
  // that has the same slug.
  const sources = [
    ...jsonPosts.map((raw) => ({ raw, archive: false })),
    ...modulePosts.map((raw) => ({ raw, archive: true })),
  ];
  for (const { raw, archive } of sources) {
    if (!raw || !raw.slug || !raw.title) continue;
    if (seen.has(raw.slug)) continue;
    if (!categoryById[raw.category]) {
      if (import.meta.env.DEV) console.warn(`[blogData] "${raw.slug}" has unknown category "${raw.category}"`);
      continue;
    }
    seen.add(raw.slug);
    posts.push(normalizePost(raw, { archive }));
  }
  return posts.sort((a, b) => timeOf(b.date) - timeOf(a.date));
}

// All posts, newest first.
const blogPosts = buildIndex();
const postsBySlug = new Map(blogPosts.map((p) => [p.slug, p]));
const postsById = new Map(blogPosts.map((p) => [p.id, p]));

// ─── Category maps (kept for existing callers; derived from taxonomy.js) ────
export const categoryNames = Object.fromEntries(categories.map((c) => [c.id, c.label]));
export const categoryPaths = Object.fromEntries(categories.map((c) => [c.id, c.path]));
export const categoryParents = Object.fromEntries(categories.map((c) => [c.id, c.section]));
export const sectionPaths = Object.fromEntries(
  Object.values(sectionById).map((s) => [s.id, s.path])
);

// ─── Queries ───────────────────────────────────────────────────────────────
function paginate(list, page, perPage) {
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const current = Math.min(Math.max(1, page || 1), totalPages);
  const start = (current - 1) * perPage;
  return { posts: list.slice(start, start + perPage), total, totalPages, page: current, perPage };
}

export function getPostsByCategory(category, page = 1, perPage = 12) {
  return paginate(blogPosts.filter((p) => p.category === category), page, perPage);
}

export function getAllPosts(page = 1, perPage = 12) {
  return paginate(blogPosts, page, perPage);
}

// Newest posts across a set of categories (used by home rails and hub pages).
export function getLatestInCategories(categoryIds, limit = 6, { exclude = [] } = {}) {
  const wanted = new Set(categoryIds);
  const skip = new Set(exclude);
  return blogPosts.filter((p) => wanted.has(p.category) && !skip.has(p.slug)).slice(0, limit);
}

export function getPostsBySection(sectionId, limit = 6) {
  const section = sectionById[sectionId];
  return section ? getLatestInCategories(section.categories, limit) : [];
}

export function countByCategory() {
  const counts = Object.fromEntries(categories.map((c) => [c.id, 0]));
  for (const p of blogPosts) counts[p.category] += 1;
  return counts;
}

export function getFeaturedPosts(limit = 4) {
  const featured = blogPosts.filter((p) => p.featured);
  return (featured.length ? featured : blogPosts).slice(0, limit);
}

export function getPostBySlug(slug) {
  return postsBySlug.get(slug) || null;
}

export function getRecentPosts(excludeSlug = null, limit = 4) {
  return blogPosts.filter((p) => p.slug !== excludeSlug).slice(0, limit);
}

// Hand-picked related posts first, then the newest posts from the same
// category, then posts sharing a tag, then the same section. Automated posts
// carry no `relatedPosts`, so the fallbacks keep every article linked.
export function getRelatedPosts(post, limit = 3) {
  if (!post) return [];
  const picked = [];
  const used = new Set([post.slug]);
  const take = (candidate) => {
    if (candidate && !used.has(candidate.slug) && picked.length < limit) {
      used.add(candidate.slug);
      picked.push(candidate);
    }
  };

  (post.relatedPosts || []).forEach((id) => take(postsById.get(id) || postsBySlug.get(id)));
  blogPosts.filter((p) => p.category === post.category).forEach(take);

  const tags = new Set(post.tags.map((t) => t.toLowerCase()));
  if (tags.size) blogPosts.filter((p) => p.tags.some((t) => tags.has(t.toLowerCase()))).forEach(take);

  const section = categoryById[post.category]?.section;
  if (section) blogPosts.filter((p) => categoryById[p.category]?.section === section).forEach(take);

  return picked;
}

// Lightweight client-side search over titles, excerpts, tags and categories.
export function searchPosts(query, limit = 8) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored = [];
  for (const p of blogPosts) {
    const title = p.title.toLowerCase();
    const rest = `${p.excerpt} ${p.tags.join(" ")} ${categoryNames[p.category]}`.toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (title.includes(term)) score += 3;
      else if (rest.includes(term)) score += 1;
      else { score = 0; break; }
    }
    if (score > 0) scored.push({ p, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || timeOf(b.p.date) - timeOf(a.p.date))
    .slice(0, limit)
    .map((s) => s.p);
}

export default blogPosts;
