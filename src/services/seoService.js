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
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: {
      "@type": "ImageObject",
      url: getFullUrl("/images/logo.svg"),
      width: 200,
      height: 60,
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
      name: siteConfig.name,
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
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.url}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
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
      url: post.featuredImage,
      width: 1200,
      height: 630,
      alt: post.featuredImageAlt,
    },
    datePublished: post.date,
    dateModified: post.dateModified || post.date,
    author: {
      "@type": "Person",
      name: post.author.name,
      url: getFullUrl("/author"),
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: getFullUrl("/images/logo.svg"),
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
    title: "Car News & Latest Updates",
    description: "Latest car news, launches, recalls, and industry updates. Stay updated with the newest automotive developments.",
    keywords: "car news, automobile news, car launches, vehicle recalls",
  },
  "cars-reviews": {
    title: "Car Reviews & Ratings",
    description: "Comprehensive car reviews, first drives, and ratings. Expert automotive reviews for sedans, SUVs, and hatchbacks.",
    keywords: "car reviews, vehicle reviews, car ratings, first drive",
  },
  "cars-prices": {
    title: "Car Prices in India",
    description: "Updated car prices, ex-showroom rates, and on-road costs. Complete price list for all car models in India.",
    keywords: "car prices, car cost, vehicle prices, automobile rates",
  },
  "cars-compare": {
    title: "Car Comparisons",
    description: "Compare cars side-by-side. Detailed vehicle comparisons with specifications, pricing, and features.",
    keywords: "car comparison, vehicle comparison, car vs car",
  },
  "bikes-news": {
    title: "Bike News & Updates",
    description: "Latest bike news, motorcycle launches, and two-wheeler updates. Breaking news from the motorcycle industry.",
    keywords: "bike news, motorcycle news, two wheeler news, bike launches",
  },
  "bikes-reviews": {
    title: "Bike Reviews & Ratings",
    description: "Honest bike reviews, motorcycle ratings, and first rides. Expert reviews for cruisers, sports bikes, and commuters.",
    keywords: "bike reviews, motorcycle reviews, bike ratings",
  },
  "bikes-prices": {
    title: "Bike Prices in India",
    description: "Updated motorcycle prices, ex-showroom rates, and on-road costs. Complete price list for all bikes in India.",
    keywords: "bike prices, motorcycle prices, two wheeler prices",
  },
  "bikes-compare": {
    title: "Bike Comparisons",
    description: "Compare motorcycles side-by-side. Detailed bike comparisons with specs, pricing, and features.",
    keywords: "bike comparison, motorcycle comparison, bike vs bike",
  },
  "ev-cars": {
    title: "Electric Car News & Reviews",
    description: "Latest electric car news, EV reviews, and updates. Discover the future of automotive with in-depth EV coverage.",
    keywords: "electric cars, EV news, electric vehicles, EV reviews",
  },
  "ev-bikes": {
    title: "Electric Bike & Scooter News",
    description: "Latest electric bike and e-scooter news, reviews, and prices. Stay updated with the electric two-wheeler revolution.",
    keywords: "electric bikes, e-bikes, e-scooters, electric motorcycles",
  },
  "buying-guide": {
    title: "Automotive Buying Guides",
    description: "Expert buying guides for cars and bikes. Learn how to choose the right vehicle for your needs.",
    keywords: "buying guide, car buying guide, motorcycle buying guide",
  },
  "insurance": {
    title: "Vehicle Insurance Guides",
    description: "Comprehensive vehicle insurance guides. Understand car insurance, bike insurance, and coverage options.",
    keywords: "car insurance, bike insurance, vehicle insurance",
  },
  "accessories": {
    title: "Vehicle Accessories & Upgrades",
    description: "Car and bike accessories, upgrades, and customization guides. Enhance your vehicle with quality accessories.",
    keywords: "car accessories, bike accessories, vehicle upgrades",
  },
  "regional": {
    title: "Regional Automotive News",
    description: "Regional automotive news, local launches, and regional market updates.",
    keywords: "regional news, local automotive news, market updates",
  },
  "motorsport": {
    title: "Motorsport News & Coverage",
    description: "Latest motorsport news, F1, MotoGP, rally, and racing coverage. Complete motorsport updates and analysis.",
    keywords: "motorsport, F1 news, MotoGP, racing news, rally",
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
