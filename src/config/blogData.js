// ─── Content layer ─────────────────────────────────────────────────────────
// Every page reads posts through the functions exported here, never by
// importing post files directly.
//
// Posts come from Supabase: scripts/fetch-posts.mjs downloads the published
// ones before each build (see supabase/README.md) into two git-ignored files:
//
//   content/supabase/posts.json    every post WITHOUT its article text
//                                  (bundled here, so the browser download
//                                  stays small however many posts there are)
//   content/supabase/content.json  slug -> article HTML; only the prerender
//                                  reads it (src/entry-server.jsx). Browsers
//                                  get one article at a time, see
//                                  utils/postContent.js.
//
// Posts are normalised once and sorted newest first.
import { categories, categoryById, sectionById } from "./taxonomy";
import siteConfig from "./siteConfig";
import {
  DEFAULT_AUTHOR,
  AUTHOR_ARJUN,
  AUTHOR_PRIYA,
  AUTHOR_RAHUL,
  AUTHOR_SNEHA,
} from "./author";

// A glob so a build without Supabase (no posts.json yet) still works.
const rawPosts = Object.values(
  import.meta.glob("../content/supabase/posts.json", { eager: true, import: "default" })
).flat();

// Posts name their author by key instead of embedding the whole object.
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

// Posts without their own `featuredImage` show the common AutoBeat image.
function normalizePost(raw) {
  return {
    ...raw,
    id: raw.id || raw.slug,
    excerpt: raw.excerpt || "",
    readingMinutes: raw.readingMinutes || 1,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    sources: Array.isArray(raw.sources) ? raw.sources : [],
    author: resolveAuthor(raw.author),
    featuredImage: raw.featuredImage || siteConfig.defaultPostImage,
    featuredImageAlt: (raw.featuredImage && raw.featuredImageAlt) || raw.title,
  };
}

function buildIndex() {
  const seen = new Set();
  const posts = [];
  for (const raw of rawPosts) {
    if (!raw || !raw.slug || !raw.title) continue;
    if (seen.has(raw.slug)) continue;
    if (!categoryById[raw.category]) {
      if (import.meta.env.DEV) console.warn(`[blogData] "${raw.slug}" has unknown category "${raw.category}"`);
      continue;
    }
    seen.add(raw.slug);
    posts.push(normalizePost(raw));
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
