import siteConfig from "../config/siteConfig";

/**
 * SEO Service - Utilities for schema generation, metadata, and URL handling
 */

// ==================== URL Utilities ====================

export function getFullUrl(path = "") {
  const base = siteConfig.url.replace(/\/$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export function getCanonicalUrl(path = "") {
  return getFullUrl(path);
}

// ==================== Metadata Generation ====================

export function generatePageMeta(options = {}) {
  const {
    title,
    description,
    ogImage,
    ogType = "website",
    twitterCard = "summary_large_image",
    author,
    publishedDate,
    modifiedDate,
    keywords,
  } = options;

  return {
    title: title || siteConfig.seo.defaultTitle,
    description: description || siteConfig.description,
    ogImage: ogImage || siteConfig.seo.ogImage,
    ogType,
    twitterCard,
    author,
    publishedDate,
    modifiedDate,
    keywords,
  };
}

// ==================== JSON-LD Schema Generators ====================

export function generateOrganizationSchema() {
  const faviconUrl = siteConfig.favicon?.startsWith("http")
    ? siteConfig.favicon
    : `${siteConfig.url}${siteConfig.favicon}`;

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: {
      "@type": "ImageObject",
      url: faviconUrl,
      width: 200,
      height: 200,
    },
    description: siteConfig.description,
    sameAs: [
      siteConfig.social.facebook,
      siteConfig.social.twitter,
      siteConfig.social.instagram,
      siteConfig.social.youtube,
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Editorial",
      email: siteConfig.contact.email,
    },
    founder: {
      "@type": "Organization",
      name: "Social Buzz Media",
    },
  };
}

export function generateWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    // Note: potentialAction/SearchAction removed — no search functionality exists on this site
  };
}

export function generateArticleSchema(post, options = {}) {
  const {
    isNewsArticle = false,
    isReview = false,
  } = options;

  const schema = {
    "@context": "https://schema.org",
    "@type": isNewsArticle ? "NewsArticle" : "Article",
    headline: post.title,
    description: post.excerpt,
    image: {
      "@type": "ImageObject",
      url: post.featuredImage.startsWith("/") ? getFullUrl(post.featuredImage) : post.featuredImage,
      alt: post.featuredImageAlt,
    },
    datePublished: post.date,
    dateModified: post.dateModified || post.date,
    author: {
      "@type": "Person",
      name: post.author.name,
      url: getFullUrl("/about"),
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: siteConfig.favicon?.startsWith("http")
          ? siteConfig.favicon
          : `${siteConfig.url}${siteConfig.favicon}`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": getFullUrl(`/post/${post.slug}`),
    },
  };

  if (isReview && post.rating) {
    schema.review = {
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: post.rating,
        bestRating: "10",
        worstRating: "1",
      },
      author: {
        "@type": "Person",
        name: post.author.name,
      },
    };

    // Add Product schema if available
    if (post.product) {
      schema.itemReviewed = {
        "@type": "Product",
        name: post.product.name,
        description: post.product.description,
        image: post.product.image,
      };

      if (post.product.price) {
        schema.itemReviewed.offers = {
          "@type": "Offer",
          price: post.product.price,
          priceCurrency: post.product.currency || "INR",
          availability: post.product.availability || "InStock",
          url: post.product.url,
        };
      }
    }
  }

  return schema;
}

export function generateBreadcrumbSchema(breadcrumbs) {
  if (!breadcrumbs || breadcrumbs.length === 0) return null;

  const itemListElement = breadcrumbs.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.label,
    item: crumb.path ? getFullUrl(crumb.path) : undefined,
  }));

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement,
  };
}

export function generateProductSchema(product, options = {}) {
  const {
    price,
    currency = "INR",
    availability = "InStock",
    ratingValue,
    ratingCount,
  } = options;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name || product.title,
    description: product.description || product.excerpt,
    image: product.image || product.featuredImage,
    url: getFullUrl(product.url),
  };

  if (price) {
    schema.offers = {
      "@type": "Offer",
      price,
      priceCurrency: currency,
      availability,
      url: getFullUrl(product.url),
    };
  }

  if (ratingValue) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue,
      bestRating: "10",
      worstRating: "1",
      ratingCount: ratingCount || 1,
    };
  }

  return schema;
}

export function generateReviewSchema(review, options = {}) {
  const {
    itemName,
    itemImage,
    itemUrl,
    ratingValue = 8,
    bestRating = 10,
    worstRating = 1,
  } = options;

  return {
    "@context": "https://schema.org",
    "@type": "Review",
    headline: review.title,
    description: review.excerpt,
    reviewBody: review.content,
    image: itemImage,
    datePublished: review.date,
    dateModified: review.dateModified || review.date,
    author: {
      "@type": "Person",
      name: review.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
    },
    reviewRating: {
      "@type": "Rating",
      ratingValue: String(ratingValue),
      bestRating: String(bestRating),
      worstRating: String(worstRating),
    },
    ...(itemName && {
      itemReviewed: {
        "@type": "Product",
        name: itemName,
        image: itemImage,
        url: itemUrl,
      },
    }),
  };
}

export function generateFAQSchema(faqs) {
  if (!faqs || faqs.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function generateCollectionPageSchema(category, postCount) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.label,
    description: category.description,
    url: getFullUrl(category.path),
    numberOfItems: postCount,
  };
}

export function generatePersonSchema(author) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: author.name,
    description: author.bio,
    image: author.avatar,
    sameAs: author.social || [],
  };
}

// ==================== Category Metadata ====================
export const categoryMetadata = {
  "cars-news": {
    title: "Car News — Latest Launches, Updates & Industry Announcements",
    description: "Stay up to date with the latest Indian car news — new launches, price revisions, manufacturer announcements, government policy changes, and expert analysis on the automotive industry.",
    keywords: "car news India, automobile news, car launches 2026, vehicle recalls, car price hike",
  },
  "cars-reviews": {
    title: "Car Reviews — In-Depth First Drives & Expert Ratings",
    description: "Read detailed car reviews and first-drive reports from the AutoBeat editorial team. We test performance, comfort, safety, and value across sedans, hatchbacks, and SUVs in real Indian conditions.",
    keywords: "car reviews India, car test drive, sedan review, SUV review, car ratings 2026",
  },
  "cars-prices": {
    title: "Car Prices in India — Ex-Showroom & On-Road Rates",
    description: "Find updated car prices for all major models available in India. Our price guides cover ex-showroom rates, on-road costs, variant-wise pricing, and monthly price revision updates.",
    keywords: "car prices India, ex-showroom price, on-road car price, car variant price list",
  },
  "cars-compare": {
    title: "Car Comparisons — Side-by-Side Specs, Features & Value",
    description: "Compare cars head-to-head with detailed specification tables, feature breakdowns, and value analysis. Our car comparisons help you decide between shortlisted models before visiting a showroom.",
    keywords: "car comparison India, car vs car, compare cars specs, which car to buy",
  },
  "bikes-news": {
    title: "Bike News — Motorcycle & Scooter Launches & Updates",
    description: "The latest two-wheeler news from India — new motorcycle launches, scooter announcements, upcoming bikes, price revisions, and industry updates covering all major brands.",
    keywords: "bike news India, motorcycle news, scooter news, two-wheeler launches 2026",
  },
  "bikes-reviews": {
    title: "Bike Reviews — Real-World Motorcycle & Scooter Tests",
    description: "Honest, hands-on bike reviews and first-ride reports. We test commuter bikes, cruisers, sportsbikes, and adventure tourers on Indian roads to give you a realistic ownership picture.",
    keywords: "bike reviews India, motorcycle review, scooter review, bike first ride, commuter bike test",
  },
  "bikes-prices": {
    title: "Bike Prices in India — All Models, All Variants",
    description: "Up-to-date motorcycle and scooter prices across all brands in India. Find ex-showroom rates, variant breakdowns, and monthly price change summaries for two-wheelers.",
    keywords: "bike prices India, motorcycle price, scooter price, two-wheeler price list 2026",
  },
  "bikes-compare": {
    title: "Bike Comparisons — Motorcycle vs Motorcycle, Feature by Feature",
    description: "Detailed motorcycle and scooter comparisons covering engine performance, fuel efficiency, features, safety, and long-term ownership costs to help you pick the right two-wheeler.",
    keywords: "bike comparison India, motorcycle vs motorcycle, scooter comparison, which bike to buy",
  },
  "ev-cars": {
    title: "Electric Car News & Reviews — India's EV Landscape",
    description: "Comprehensive coverage of electric cars in India — new EV launches, real-world range tests, charging infrastructure updates, government subsidies, and in-depth EV reviews for Indian buyers.",
    keywords: "electric car India, EV news, electric vehicle reviews, EV range test, EV subsidy India",
  },
  "ev-bikes": {
    title: "Electric Bikes & Scooters — News, Reviews & Prices",
    description: "Everything about electric two-wheelers in India — latest e-scooter launches, real-world range tests, battery technology explainers, charging guides, and brand-by-brand comparisons.",
    keywords: "electric bike India, e-scooter news, EV scooter review, Ola Ather TVS iQube",
  },
  "buying-guide": {
    title: "Automotive Buying Guides — Expert Advice for Indian Buyers",
    description: "Step-by-step buying guides for cars, bikes, and EVs tailored to Indian road conditions, budgets, and regulations. From first-car advice to insurance tips, we help you make informed decisions.",
    keywords: "car buying guide India, how to buy a car, first car tips, vehicle buying advice 2026",
  },
  "insurance": {
    title: "Vehicle Insurance Guides — Car & Bike Insurance in India",
    description: "Practical guides to car and bike insurance in India — understand comprehensive vs third-party policies, add-ons, premium calculation, NCB benefits, and how to file a claim correctly.",
    keywords: "car insurance India, bike insurance, vehicle insurance guide, IRDAI, comprehensive cover",
  },
  "accessories": {
    title: "Car & Bike Accessories — Reviews, Guides & Recommendations",
    description: "Curated reviews and guides for car and bike accessories in India — dashcams, seat covers, infotainment upgrades, safety gear, and maintenance products reviewed by our editorial team.",
    keywords: "car accessories India, bike accessories, dashcam review, car care products, auto upgrades",
  },
  "regional": {
    title: "Regional Automotive News — State-Level Updates Across India",
    description: "State-specific automotive news and updates from across India — EV subsidies by state, regional launches, local RTO guidelines, city-specific driving regulations, and market trends.",
    keywords: "regional car news India, EV subsidy by state, Bengal automotive, Mumbai car news, Delhi vehicle news",
  },
  "motorsport": {
    title: "Motorsport News — F1, MotoGP, WRC & Indian Racing",
    description: "In-depth coverage of global and Indian motorsport — Formula 1, MotoGP, WRC, WEC, and Indian racing series. Race results, team news, technical analysis, and driver profiles.",
    keywords: "F1 news India, MotoGP updates, motorsport news, Indian Grand Prix, rally racing",
  },
};

export function getCategoryMetadata(categoryKey) {
  return categoryMetadata[categoryKey] || {
    title: categoryKey,
    description: `Articles about ${categoryKey}`,
    keywords: categoryKey,
  };
}

// ==================== Utility Helpers ====================

export function formatDateForSchema(dateString) {
  const date = new Date(dateString);
  return date.toISOString();
}

export function truncateDescription(text, maxLength = 160) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + "...";
}

export function generateImageAlt(title, index = 0) {
  return `${title} - Image ${index + 1}`;
}

export function getImageDimensions(imagePath) {
  // Default to standard OG image dimensions
  return {
    width: 1200,
    height: 630,
  };
}

export default {
  getFullUrl,
  getCanonicalUrl,
  generatePageMeta,
  generateOrganizationSchema,
  generateWebsiteSchema,
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateProductSchema,
  generateReviewSchema,
  generateFAQSchema,
  generateCollectionPageSchema,
  generatePersonSchema,
  categoryMetadata,
  getCategoryMetadata,
};
