import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import siteConfig from "../config/siteConfig";

/**
 * useSeo Hook - Handles SEO metadata and page-specific setup
 * Usage: useSeo({ title, description, ogImage, schema })
 */

export function useSeo(options = {}) {
  const location = useLocation();
  const {
    title,
    description,
    ogImage,
    twitterCard = "summary_large_image",
    author,
    publishedDate,
    modifiedDate,
    keywords,
  } = options;

  useEffect(() => {
    // Update document title
    const fullTitle = title
      ? siteConfig.seo.titleTemplate.replace("%s", title)
      : siteConfig.seo.defaultTitle;
    document.title = fullTitle;

    // Helper to set meta tags
    const setMeta = (name, content, property = false) => {
      const attr = property ? "property" : "name";
      let el = document.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    // Set standard meta tags
    if (description) {
      setMeta("description", description);
    }

    // Open Graph tags
    if (title) {
      setMeta("og:title", title, true);
    }
    if (description) {
      setMeta("og:description", description, true);
    }
    if (ogImage) {
      setMeta("og:image", ogImage, true);
      setMeta("og:image:width", "1200", true);
      setMeta("og:image:height", "630", true);
    }
    setMeta("og:type", "article", true);
    setMeta("og:url", `${siteConfig.url}${location.pathname}`, true);
    setMeta("og:site_name", siteConfig.name, true);

    // Twitter Card tags
    setMeta("twitter:card", twitterCard);
    if (title) {
      setMeta("twitter:title", title);
    }
    if (description) {
      setMeta("twitter:description", description);
    }
    if (ogImage) {
      setMeta("twitter:image", ogImage);
    }
    setMeta("twitter:creator", siteConfig.seo.twitterHandle);

    // Article specific tags
    if (publishedDate) {
      setMeta("article:published_time", publishedDate, true);
    }
    if (modifiedDate) {
      setMeta("article:modified_time", modifiedDate, true);
    }
    if (author) {
      setMeta("article:author", author, true);
    }

    // Keywords
    if (keywords) {
      setMeta("keywords", keywords);
    }

    // Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${siteConfig.url}${location.pathname}`);

  }, [title, description, ogImage, twitterCard, author, publishedDate, modifiedDate, keywords, location.pathname]);
}

export default useSeo;
