// Build step 0 (see "build" in package.json).
// Downloads every published post from Supabase and writes them to
// src/content/supabase/posts.json, which src/config/blogData.js bundles like
// any other post source. Pages are still prerendered from that file, so
// AdSense and search engines get full HTML; nothing calls Supabase at runtime.
//
// Needs two environment variables (in CI: GitHub Actions secrets; locally:
// .env.local, see .env.example):
//   SUPABASE_URL              https://<project-ref>.supabase.co
//   SUPABASE_PUBLISHABLE_KEY  sb_publishable_...  (read-only under RLS)
// Never use the secret / service_role key here.
//
// Without them a local build just skips Supabase. In CI (CI=true) a missing
// variable or a failed download stops the build, so a deploy can never
// silently drop every automated post.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "src", "content", "supabase");
const outFile = path.join(outDir, "posts.json");
const isCI = Boolean(process.env.CI);
const PAGE = 1000; // PostgREST's default max rows per request

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(path.join(root, file));
  } catch {
    // file absent: fine
  }
}

const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const key = process.env.SUPABASE_PUBLISHABLE_KEY;

async function write(posts) {
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(outFile, JSON.stringify(posts) + "\n");
}

function fail(message) {
  if (isCI) {
    console.error(`[fetch-posts] ${message}`);
    process.exit(1);
  }
  console.warn(`[fetch-posts] ${message}\n[fetch-posts] Continuing without Supabase posts (local build).`);
}

if (!url || !key) {
  fail("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are not set.");
  if (!isCI) await write([]);
} else {
  try {
    const posts = await fetchAll();
    await write(posts);
    console.log(`[fetch-posts] ${posts.length} published posts from Supabase`);
  } catch (err) {
    // Keep whatever an earlier local run wrote; CI exits inside fail().
    fail(err.message);
    try {
      await fs.access(outFile);
    } catch {
      await write([]);
    }
  }
}

async function fetchAll() {
  const columns = [
    "slug", "title", "excerpt", "content", "category_id", "author_key", "tags",
    "featured_image", "featured_image_alt", "featured", "published_at", "updated_at", "source_urls",
  ].join(",");
  const rows = [];
  for (let offset = 0; ; offset += PAGE) {
    // RLS already limits the publishable key to published, non-scheduled
    // posts; the status filter only makes the intent explicit.
    const query = `select=${columns}&status=eq.published&order=published_at.desc,slug.asc&limit=${PAGE}&offset=${offset}`;
    const res = await fetch(`${url}/rest/v1/posts?${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      const body = (await res.text()).slice(0, 300);
      throw new Error(`Supabase responded ${res.status}: ${body}`);
    }
    const page = await res.json();
    rows.push(...page);
    if (page.length < PAGE) break;
  }
  return rows.map(toPost);
}

// Same shape as the JSON post files described in src/content/posts/README.md.
function toPost(row) {
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    category: row.category_id,
    author: row.author_key || "editorial",
    tags: row.tags || [],
    date: row.published_at,
    dateModified: row.updated_at,
    ...(row.featured_image && { featuredImage: row.featured_image }),
    ...(row.featured_image_alt && { featuredImageAlt: row.featured_image_alt }),
    featured: Boolean(row.featured),
    sources: (row.source_urls || []).filter((u) => /^https?:\/\//i.test(u)),
  };
}
