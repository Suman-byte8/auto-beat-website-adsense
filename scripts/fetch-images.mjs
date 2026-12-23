// Downloads a freely licensed featured photo for every post from Wikimedia Commons
// and records its attribution, so the site self-hosts all article images.
//
//   npm run build              (the script reads posts from dist-server/)
//   node scripts/fetch-images.mjs [slug ...]     fetch posts without an image (or the listed slugs)
//   node scripts/fetch-images.mjs --optimize     re-encode existing images as WebP
//
// Search queries per post live in scripts/image-queries.json (first match wins).
// A value is either a list of queries or { "queries": [...], "caption": "..." };
// a query of the form "File:<name>" selects that exact Commons file, and the
// optional caption explains what the photo shows when it isn't the exact model.
// Output: public/images/posts/<slug>.webp and src/config/imageCredits.json.
// After fetching, set each post's featuredImage to the `src` recorded in the credits.
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "images", "posts");
const creditsFile = path.join(root, "src", "config", "imageCredits.json");
const UA = "AutoBeatImageFetcher/1.0 (https://autobeat.in; hellosocialbuzzmedia@gmail.com)";
const MAX_WIDTH = 1200;
const WEBP_QUALITY = 78;

const args = process.argv.slice(2);
const optimizeOnly = args.includes("--optimize");
const onlySlugs = args.filter((a) => !a.startsWith("--"));

const queries = JSON.parse(await fs.readFile(path.join(root, "scripts", "image-queries.json"), "utf8"));
const credits = existsSync(creditsFile) ? JSON.parse(await fs.readFile(creditsFile, "utf8")) : {};

const FREE_LICENSE = /^(CC0|CC BY(-SA)? \d|CC BY(-SA)?$|Public domain|PD)/i;
const SKIP_TITLE = /logo|map|diagram|chart|icon|flag|badge|emblem|sign\b|poster|brochure|\.svg|\.gif|\.tif/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stripHtml = (s = "") => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

async function saveCredits() {
  const sorted = Object.fromEntries(Object.entries(credits).sort(([a], [b]) => a.localeCompare(b)));
  await fs.writeFile(creditsFile, JSON.stringify(sorted, null, 2) + "\n");
}

// Resizes to MAX_WIDTH and writes <slug>.webp, removing any other format for that slug.
async function writeWebp(slug, input) {
  const src = `/images/posts/${slug}.webp`;
  const buffer = await sharp(input).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY }).toBuffer();
  await fs.writeFile(path.join(root, "public", src), buffer);
  for (const ext of ["jpg", "png"]) {
    const old = path.join(outDir, `${slug}.${ext}`);
    if (existsSync(old)) await fs.unlink(old);
  }
  return src;
}

if (optimizeOnly) {
  for (const [slug, credit] of Object.entries(credits)) {
    if (credit.src.endsWith(".webp")) continue;
    const input = await fs.readFile(path.join(root, "public", credit.src));
    credit.src = await writeWebp(slug, input);
  }
  await saveCredits();
  console.log("Optimised images to WebP.");
  process.exit(0);
}

async function getJson(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return res.json();
    await sleep(2000 * (attempt + 1));
  }
  throw new Error(`Request failed: ${url}`);
}

const IMAGEINFO = {
  prop: "imageinfo", iiprop: "url|extmetadata|size|mime", iiurlwidth: "1280",
  iiextmetadatafilter: "LicenseShortName|Artist|LicenseUrl|Credit",
};

// minRatio: landscape photos are preferred; a relaxed pass accepts near-square ones
// (cards crop to 16:9 with object-fit: cover).
async function searchCommons(query, minRatio = 1.25) {
  const params = new URLSearchParams({
    action: "query", format: "json", generator: "search", gsrnamespace: "6",
    gsrsearch: `${query} filetype:bitmap`, gsrlimit: "20", ...IMAGEINFO,
  });
  const data = await getJson(`https://commons.wikimedia.org/w/api.php?${params}`);
  const pages = Object.values(data.query?.pages || {}).sort((a, b) => a.index - b.index);
  return pages
    .map((p) => ({ title: p.title, info: p.imageinfo?.[0] }))
    .filter(({ title, info }) => {
      if (!info || SKIP_TITLE.test(title)) return false;
      if (!["image/jpeg", "image/png"].includes(info.mime)) return false;
      const license = info.extmetadata?.LicenseShortName?.value || "";
      if (!FREE_LICENSE.test(license)) return false;
      const ratio = info.width / info.height;
      return info.width >= 1000 && ratio >= minRatio && ratio <= 2.2;
    })
    // Prefer JPEG photos over PNG renders/screenshots
    .sort((a, b) => (a.info.mime === "image/jpeg" ? 0 : 1) - (b.info.mime === "image/jpeg" ? 0 : 1));
}

async function getCommonsFile(title) {
  const params = new URLSearchParams({ action: "query", format: "json", titles: title, ...IMAGEINFO });
  const data = await getJson(`https://commons.wikimedia.org/w/api.php?${params}`);
  const page = Object.values(data.query?.pages || {})[0];
  const info = page?.imageinfo?.[0];
  if (!info || !FREE_LICENSE.test(info.extmetadata?.LicenseShortName?.value || "")) return null;
  return { title: page.title, info };
}

async function download(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    await sleep(3000 * (attempt + 1));
  }
  throw new Error(`Download failed: ${url}`);
}

const { blogPosts } = await import(pathToFileURL(path.join(root, "dist-server", "entry-server.js")).href);
await fs.mkdir(outDir, { recursive: true });
const usedFiles = new Set(Object.values(credits).map((c) => c.file));
const missing = [];

for (const post of blogPosts) {
  const { slug } = post;
  if (onlySlugs.length && !onlySlugs.includes(slug)) continue;
  if (!onlySlugs.length && credits[slug] && existsSync(path.join(root, "public", credits[slug].src))) continue;

  const entry = queries[slug];
  if (!entry) { missing.push(`${slug} (no query)`); continue; }
  const list = Array.isArray(entry) ? entry : entry.queries;

  let chosen = null;
  for (const minRatio of [1.25, 1.0]) {
    for (const q of list) {
      if (q.startsWith("File:")) {
        chosen = await getCommonsFile(q);
        if (chosen) break;
        continue;
      }
      const results = await searchCommons(q, minRatio);
      chosen = results.find((r) => !usedFiles.has(r.title)) || results[0] || null;
      await sleep(300);
      if (chosen) break;
    }
    if (chosen) break;
  }
  if (!chosen) { missing.push(`${slug} (no free image for: ${list.join(" | ")})`); continue; }

  const { info, title } = chosen;
  const src = await writeWebp(slug, await download(info.thumburl || info.url));
  const meta = info.extmetadata || {};
  credits[slug] = {
    src,
    file: title,
    page: info.descriptionurl,
    author: stripHtml(meta.Artist?.value) || "Unknown author",
    license: meta.LicenseShortName?.value || "",
    licenseUrl: meta.LicenseUrl?.value || "",
    ...(entry.caption && { caption: entry.caption }),
  };
  usedFiles.add(title);
  console.log(`✓ ${slug} ← ${title} (${credits[slug].license})`);
  await sleep(500);
}

await saveCredits();
const unknown = Object.keys(queries).filter((s) => !blogPosts.some((p) => p.slug === s));
console.log(`\nDone. ${Object.keys(credits).length} credited images.`);
if (missing.length) console.log("Missing:\n  " + missing.join("\n  "));
if (unknown.length) console.log("Queries for unknown slugs:\n  " + unknown.join("\n  "));
