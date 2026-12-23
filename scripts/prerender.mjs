// Build step 3 of 3 (see "build" in package.json).
// Renders every route to static HTML using the SSR bundle in dist-server/ and
// writes it into dist/, then regenerates dist/sitemap.xml from the post data.
//
// Output layout (served by public/.htaccess):
//   /               -> dist/index.html
//   /cars/news      -> dist/cars/news.html
//   /post/<slug>    -> dist/post/<slug>.html
//   unknown routes  -> dist/404.html (served with a real 404 status)
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const SITE_URL = "https://autobeat.in";

const { render, getRoutes, blogPosts, categoryPaths, categoryParents, sectionPaths, contentBySlug } = await import(
  pathToFileURL(path.join(root, "dist-server", "entry-server.js")).href
);

const template = await fs.readFile(path.join(distDir, "index.html"), "utf8");
if (!template.includes("<!--app-head-->") || !template.includes("<!--app-html-->")) {
  throw new Error("index.html is missing the <!--app-head--> / <!--app-html--> placeholders");
}

function outputFile(route) {
  if (route === "/") return path.join(distDir, "index.html");
  return path.join(distDir, `${route.replace(/^\//, "")}.html`);
}

// JSON inside <script> must not be able to close the tag or open a comment.
const safeJson = (value) =>
  JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

async function renderPage(route) {
  const { html, helmet } = await render(route);
  const head = helmet
    ? [helmet.title, helmet.meta, helmet.link, helmet.script].map((h) => h.toString()).join("\n    ")
    : "";
  // A post page carries its own article text so the browser can hydrate it
  // without the text being in the JavaScript bundle (src/utils/postContent.js).
  const slug = route.startsWith("/post/") ? route.slice("/post/".length) : null;
  const embed =
    slug && typeof contentBySlug[slug] === "string"
      ? `<script id="post-content" type="application/json">${safeJson({ slug, html: contentBySlug[slug] })}</script>`
      : "";
  return template
    .replace("<!--app-head-->", () => head)
    .replace("<!--app-html-->", () => html)
    .replace("</body>", () => `${embed}</body>`);
}

const routes = getRoutes();
for (const route of routes) {
  const file = outputFile(route);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, await renderPage(route));
}
await fs.writeFile(path.join(distDir, "404.html"), await renderPage("/__not-found__"));
console.log(`Prerendered ${routes.length} routes + 404.html`);

// Article text for in-app navigation between posts: /post-content/<slug>.json
const contentDir = path.join(distDir, "post-content");
await fs.mkdir(contentDir, { recursive: true });
for (const post of blogPosts) {
  const html = contentBySlug[post.slug];
  if (typeof html === "string") {
    await fs.writeFile(path.join(contentDir, `${post.slug}.json`), JSON.stringify({ slug: post.slug, html }));
  }
}

// ─── Sitemap ────────────────────────────────────────────────────────────────
const lastmodOf = (post) => post.dateModified || post.date;
const newest = (posts) => posts.map(lastmodOf).sort().at(-1);

const entries = [{ loc: "/", lastmod: newest(blogPosts), changefreq: "daily", priority: "1.0" }];
for (const [section, hubPath] of Object.entries(sectionPaths)) {
  const posts = blogPosts.filter((p) => categoryParents[p.category] === section);
  if (posts.length === 0) continue;
  entries.push({ loc: hubPath, lastmod: newest(posts), changefreq: "daily", priority: "0.9" });
}
for (const [category, listingPath] of Object.entries(categoryPaths)) {
  const posts = blogPosts.filter((p) => p.category === category);
  if (posts.length === 0) continue;
  entries.push({ loc: listingPath, lastmod: newest(posts), changefreq: "daily", priority: "0.8" });
}
for (const post of blogPosts) {
  entries.push({ loc: `/post/${post.slug}`, lastmod: lastmodOf(post), changefreq: "monthly", priority: "0.7" });
}
for (const page of ["/about", "/contact", "/editorial-policy", "/write-for-us", "/advertise",
  "/privacy-policy", "/terms-of-service", "/disclaimer", "/cookie-policy"]) {
  entries.push({ loc: page, changefreq: "yearly", priority: "0.3" });
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(({ loc, lastmod, changefreq, priority }) =>
    [
      "  <url>",
      `    <loc>${SITE_URL}${loc === "/" ? "/" : loc}</loc>`,
      lastmod && `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      "  </url>",
    ].filter(Boolean).join("\n")
  )
  .join("\n")}
</urlset>
`;
await fs.writeFile(path.join(distDir, "sitemap.xml"), sitemap);
console.log(`Wrote sitemap.xml with ${entries.length} URLs`);
