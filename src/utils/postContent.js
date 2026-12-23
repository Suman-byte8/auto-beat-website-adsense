// Article text (HTML) is kept out of the JavaScript bundle so the download
// stays small however many posts the site has. Where it comes from:
//
//   prerender (build)   registerPostContent() with every article, called by
//                       src/entry-server.jsx, so each page is rendered whole
//   first page load     the prerendered page embeds its own article in
//                       <script id="post-content" type="application/json">,
//                       so hydration renders exactly the same HTML
//   in-app navigation   /post-content/<slug>.json, written next to the pages
//                       by scripts/prerender.mjs (and served from
//                       src/content/supabase/content.json by the dev server)
import { useEffect, useState } from "react";

export const POST_CONTENT_ELEMENT_ID = "post-content";
export const postContentUrl = (slug) => `/post-content/${slug}.json`;

const cache = new Map();

export function registerPostContent(contentBySlug) {
  for (const [slug, html] of Object.entries(contentBySlug || {})) cache.set(slug, html);
}

function readEmbedded(slug) {
  if (typeof document === "undefined") return undefined;
  const el = document.getElementById(POST_CONTENT_ELEMENT_ID);
  if (!el) return undefined;
  try {
    const data = JSON.parse(el.textContent);
    if (data && typeof data.html === "string") cache.set(data.slug, data.html);
  } catch {
    // malformed: fall back to fetching
  }
  el.remove(); // read once; later navigations fetch
  return cache.get(slug);
}

function getCached(slug) {
  return cache.has(slug) ? cache.get(slug) : readEmbedded(slug);
}

// Returns { html, status } where status is "ready", "loading" or "error".
export function usePostContent(slug) {
  const [state, setState] = useState(() => ({ slug, html: getCached(slug), failed: false }));
  const current = state.slug === slug ? state : { slug, html: getCached(slug), failed: false };

  useEffect(() => {
    if (!slug || cache.has(slug)) {
      if (state.slug !== slug) setState({ slug, html: cache.get(slug), failed: false });
      return undefined;
    }
    let cancelled = false;
    fetch(postContentUrl(slug))
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data) => {
        cache.set(slug, data.html);
        if (!cancelled) setState({ slug, html: data.html, failed: false });
      })
      .catch(() => {
        if (!cancelled) setState({ slug, html: undefined, failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  if (typeof current.html === "string") return { html: current.html, status: "ready" };
  return { html: "", status: current.failed ? "error" : "loading" };
}
