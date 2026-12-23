// Server entry used only at build time by scripts/prerender.mjs to turn every
// route into static HTML, so crawlers (Googlebot, AdSense) receive the full
// article content without having to execute JavaScript.
import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import App from "./App";
import blogPosts, { categoryPaths, categoryParents, sectionPaths } from "./config/blogData";
import { registerPostContent } from "./utils/postContent";

// Article text lives outside the browser bundle (see utils/postContent.js);
// the prerender needs all of it. A glob, so a build without Supabase works.
const contentBySlug = Object.assign(
  {},
  ...Object.values(import.meta.glob("./content/supabase/content.json", { eager: true, import: "default" }))
);
registerPostContent(contentBySlug);

const staticPages = [
  "/",
  "/about",
  "/contact",
  "/write-for-us",
  "/advertise",
  "/privacy-policy",
  "/terms-of-service",
  "/disclaimer",
  "/cookie-policy",
  "/editorial-policy",
  "/image-credits",
];

export function getRoutes() {
  return [
    ...staticPages,
    ...Object.values(sectionPaths),
    ...Object.values(categoryPaths),
    ...blogPosts.map((post) => `/post/${post.slug}`),
  ];
}

export { blogPosts, categoryPaths, categoryParents, sectionPaths, contentBySlug };

export async function render(url) {
  const helmetContext = {};
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <HelmetProvider context={helmetContext}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HelmetProvider>
    </StrictMode>
  );

  let html = "";
  for await (const chunk of prelude) html += chunk;

  return { html, helmet: helmetContext.helmet };
}
