import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Helmet as ReactHelmet } from "react-helmet-async";
import siteConfig from "../config/siteConfig";

/**
 * Enhanced Helmet Component for SEO
 * Manages all head metadata including title, meta tags, canonical URL, etc.
 */

export function Helmet({
  title,
  description,
  ogImage,
  ogType = "website",
  canonicalUrl,
  twitterCard = "summary_large_image",
  author,
  publishedDate,
  modifiedDate,
  keywords,
  noindex = false,
}) {
  const location = useLocation();

  // Generate full title
  const fullTitle = title
    ? siteConfig.seo.titleTemplate.replace("%s", title)
    : siteConfig.seo.defaultTitle;

  // Generate canonical URL
  const canonical = canonicalUrl || `${siteConfig.url}${location.pathname}`;

  // Ensure description doesn't exceed recommended length
  const metaDescription = description
    ? description.substring(0, 160)
    : siteConfig.description.substring(0, 160);

  // Use provided ogImage or default
  const ogImageUrl = ogImage || siteConfig.seo.ogImage;

  return (
    <ReactHelmet>
      {/* Basic Meta Tags */}
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="author" content={author || siteConfig.contact.email} />
      
      {/* Indexing */}
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
      )}

      {/* Canonical URL */}
      <link rel="canonical" href={canonical} />

      {/* Open Graph */}
      <meta property="og:title" content={title || fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonical} />
      <meta property="og:site_name" content={siteConfig.name} />
      <meta property="og:image" content={ogImageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      {/* Twitter Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={title || fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={ogImageUrl} />
      <meta name="twitter:creator" content={siteConfig.seo.twitterHandle} />

      {/* Article Meta Tags (if applicable) */}
      {publishedDate && (
        <meta property="article:published_time" content={publishedDate} />
      )}
      {modifiedDate && (
        <meta property="article:modified_time" content={modifiedDate} />
      )}
      {author && <meta property="article:author" content={author} />}

      {/* Google Discover */}
      <meta name="googlebot" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />

      {/* Locale and Language */}
      <meta property="og:locale" content={siteConfig.locale} />
      <link rel="alternate" hrefLang="en-IN" href={canonical} />

      {/* Mobile Meta */}
      <meta name="theme-color" content="#2563eb" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />

      {/* Preconnect to external domains (performance) */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    </ReactHelmet>
  );
}

export default Helmet;
