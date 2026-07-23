// ─── Cars ──────────────────────────────────────────────────────────────────
import carNewsPosts    from "./blogs/cars/news.js";       // Cars > News
import carsReviewsPosts from "./blogs/cars/reviews.js";   // Cars > Reviews  (cars-only)
import carsPricesPosts from "./blogs/cars/prices.js";     // Cars > Prices
import carsComparePosts from "./blogs/cars/compare.js";   // Cars > Compare  (cars-only)

// ─── Bikes ─────────────────────────────────────────────────────────────────
import bikesNewsPosts   from "./blogs/bikes/news.js";     // Bikes > News    (legacy + news/bike-news merged in blogData)
import bikeNewsPosts    from "./blogs/news/bike-news.js"; // Bikes > News    (recent bike news)
import bikesReviewsPosts from "./blogs/bikes/reviews.js"; // Bikes > Reviews
import bikesPricesPosts from "./blogs/bikes/prices.js";   // Bikes > Prices
import bikesComparePosts from "./blogs/bikes/compare.js"; // Bikes > Compare (bikes-only, merges comparisons.js)

// ─── EV ────────────────────────────────────────────────────────────────────
import evCarsPosts  from "./blogs/ev/cars.js";            // EV > EV Cars
import evBikesPosts from "./blogs/ev/bikes.js";           // EV > EV Bikes

// ─── Standalone nav items ──────────────────────────────────────────────────
import buyingGuidePosts from "./blogs/guides/buying-guides.js"; // Buying Guide
import insurancePosts   from "./blogs/insurance/index.js";      // Insurance
import accessoriesPosts from "./blogs/guides/accessories.js";   // Accessories
import regionalPosts    from "./blogs/regional/index.js";       // Regional
import motorsportPosts  from "./blogs/motorsport/index.js";     // Motorsport (under Cars)

const blogPosts = [
  // Cars
  ...carNewsPosts,
  ...carsReviewsPosts,
  ...carsPricesPosts,
  ...carsComparePosts,
  // Bikes
  ...bikeNewsPosts,    // recent bike news (news/bike-news.js)
  ...bikesNewsPosts,   // legacy bike news (bikes/news.js)
  ...bikesReviewsPosts,
  ...bikesPricesPosts,
  ...bikesComparePosts,
  // EV
  ...evCarsPosts,
  ...evBikesPosts,
  // Standalone
  ...buyingGuidePosts,
  ...insurancePosts,
  ...accessoriesPosts,
  ...regionalPosts,
  ...motorsportPosts,
];

function sortPostsByDate(posts) {
  return [...posts].sort((a, b) => {
    const aTime = new Date(a.date).getTime();
    const bTime = new Date(b.date).getTime();
    const aValue = Number.isNaN(aTime) ? 0 : aTime;
    const bValue = Number.isNaN(bTime) ? 0 : bTime;
    return bValue - aValue;
  });
}

export const categoryNames = {
  "cars-news": "Car News",
  "cars-reviews": "Car Reviews",
  "cars-prices": "Car Prices",
  "cars-compare": "Car Comparisons",
  "bikes-news": "Bike News",
  "bikes-reviews": "Bike Reviews",
  "bikes-prices": "Bike Prices",
  "bikes-compare": "Bike Comparisons",
  "ev-cars": "EV Cars",
  "ev-bikes": "EV Bikes",
  "buying-guide": "Buying Guide",
  "insurance": "Insurance",
  "accessories": "Accessories",
  "regional": "Regional",
  "motorsport": "Motorsport",
};

export const categoryParents = {
  "cars-news": "cars",
  "cars-reviews": "cars",
  "cars-prices": "cars",
  "cars-compare": "cars",
  "bikes-news": "bikes",
  "bikes-reviews": "bikes",
  "bikes-prices": "bikes",
  "bikes-compare": "bikes",
  "ev-cars": "ev",
  "ev-bikes": "ev",
  "buying-guide": null,
  "insurance": null,
  "accessories": null,
  "regional": null,
  "motorsport": "cars",
};

export function getPostsByCategory(category, page = 1, perPage = 6) {
  const filtered = sortPostsByDate(blogPosts.filter((post) => post.category === category));
  const total = filtered.length;
  const totalPages = Math.ceil(total / perPage);
  const start = (page - 1) * perPage;
  const posts = filtered.slice(start, start + perPage);
  return { posts, total, totalPages, page, perPage };
}

export function getAllPosts(page = 1, perPage = 6) {
  const sortedPosts = sortPostsByDate(blogPosts);
  const total = sortedPosts.length;
  const totalPages = Math.ceil(total / perPage);
  const start = (page - 1) * perPage;
  const posts = sortedPosts.slice(start, start + perPage);
  return { posts, total, totalPages, page, perPage };
}

export function getFeaturedPosts(limit = 4) {
  return sortPostsByDate(blogPosts.filter((post) => post.featured)).slice(0, limit);
}

export function getPostBySlug(slug) {
  return blogPosts.find((post) => post.slug === slug) || null;
}

export function getRelatedPosts(post) {
  if (!post || !post.relatedPosts) return [];
  return post.relatedPosts.map((id) => blogPosts.find((p) => p.id === id)).filter(Boolean);
}

export function getRecentPosts(excludeSlug = null, limit = 4) {
  return sortPostsByDate(blogPosts.filter((post) => post.slug !== excludeSlug)).slice(0, limit);
}

export default blogPosts;
