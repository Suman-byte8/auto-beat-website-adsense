// Build step 0 (see "build" in package.json).
// Downloads every published post from Supabase into two git-ignored files:
//   src/content/supabase/posts.json    posts without their article text;
//                                      src/config/blogData.js bundles it
//   src/content/supabase/content.json  slug -> article HTML; only the
//                                      prerender reads it (entry-server.jsx)
// Every page is still prerendered in full, so AdSense and search engines get
// complete HTML; nothing calls Supabase at runtime.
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
import { calculateReadingTime } from "../src/utils/readingTime.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "src", "content", "supabase");
const outFile = path.join(outDir, "posts.json");
const contentFile = path.join(outDir, "content.json");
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
  const content = {};
  const meta = posts.map(({ content: html, ...post }) => {
    content[post.slug] = html;
    return post;
  });
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(outFile, JSON.stringify(meta) + "\n");
  await fs.writeFile(contentFile, JSON.stringify(content) + "\n");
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
      await fs.access(contentFile);
    } catch {
      await write([]);
    }
  }
}

async function fetchAll() {
  // Declared here, not at module level: the module's main code runs above
  const BASE_COLUMNS = [
    "slug", "title", "excerpt", "content", "category_id", "author_key", "tags",
    "featured_image", "featured_image_alt", "featured", "published_at", "updated_at", "source_urls",
  ];
  try {
    return await fetchRows([...BASE_COLUMNS, "featured_image_credit"]);
  } catch (err) {
    // Database without the photo-credit migration yet: build without credits
    // (posts then keep the common image; see toImage).
    if (!/featured_image_credit/.test(err.message)) throw err;
    console.warn("[fetch-posts] featured_image_credit column missing; run supabase/migrations/20261223000000_featured_image_credit.sql");
    return fetchRows(BASE_COLUMNS);
  }
}

async function fetchRows(columnList) {
  const columns = columnList.join(",");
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

// Function declarations (hoisted): the module's main code runs above them
function httpsUrl(u) {
  return typeof u === "string" && /^https:\/\/[^\s"<>]+$/.test(u) ? u : "";
}
function plainText(v, max) {
  return typeof v === "string" ? v.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max) : "";
}

// A third-party photo is only used when its credit is complete; otherwise the
// post falls back to the common image rather than showing an uncredited photo.
function toImage(row) {
  const image = row.featured_image || "";
  if (!image) return {};
  if (image.startsWith("/")) {
    return { featuredImage: image, ...(row.featured_image_alt && { featuredImageAlt: row.featured_image_alt }) };
  }
  const c = row.featured_image_credit;
  const credit = c && typeof c === "object" && {
    file: plainText(c.file, 200),
    page: httpsUrl(c.page),
    author: plainText(c.author, 120),
    license: plainText(c.license, 40),
    licenseUrl: httpsUrl(c.licenseUrl),
    ...(plainText(c.caption, 160) && { caption: plainText(c.caption, 160) }),
  };
  if (!httpsUrl(image) || !credit || !credit.page || !credit.author || !credit.license) return {};
  return { featuredImage: image, featuredImageAlt: row.featured_image_alt || "", imageCredit: credit };
}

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
    ...toImage(row),
    featured: Boolean(row.featured),
    sources: (row.source_urls || []).filter((u) => /^https?:\/\//i.test(u)),
    readingMinutes: calculateReadingTime(row.content),
  };
}
