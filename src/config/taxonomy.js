// ─── Site taxonomy: the single source of truth ─────────────────────────────
// Routes (App.jsx), prerendered pages (entry-server.jsx), the sitemap, the
// header, the footer, breadcrumbs and the home page rails are all derived from
// the two lists below. To add a category: add it here, give it SEO copy in
// services/seoService.js (categoryMetadata) and an intro in categoryIntros.js.
//
// A post belongs to exactly one category, via its `category` field (the id).

// Sections are the hub pages (/cars, /bikes, /ev) that group several categories.
export const sections = [
  {
    id: "cars",
    label: "Cars",
    path: "/cars",
    tone: "brand",
    tagline: "Launches, first drives, price moves and head-to-heads from India's car market.",
    seo: {
      title: "Cars — News, Reviews, Prices & Comparisons",
      description:
        "Everything about cars in India in one place: the latest launches and news, expert reviews, updated prices, side-by-side comparisons and motorsport.",
      keywords: "car news India, car reviews, car prices, car comparison, new car launches",
    },
    categories: ["cars-news", "cars-reviews", "cars-prices", "cars-compare", "motorsport"],
  },
  {
    id: "bikes",
    label: "Bikes",
    path: "/bikes",
    tone: "amber",
    tagline: "Motorcycles and scooters — new launches, real-world rides, prices and comparisons.",
    seo: {
      title: "Bikes — Motorcycle & Scooter News, Reviews & Prices",
      description:
        "India's two-wheeler coverage in one place: motorcycle and scooter launches, first-ride reviews, updated prices and head-to-head comparisons.",
      keywords: "bike news India, motorcycle reviews, scooter prices, bike comparison",
    },
    categories: ["bikes-news", "bikes-reviews", "bikes-prices", "bikes-compare"],
  },
  {
    id: "ev",
    label: "EV",
    path: "/ev",
    tone: "emerald",
    tagline: "Electric cars and two-wheelers — range, charging, subsidies and the new launches.",
    seo: {
      title: "Electric Vehicles — EV Cars & EV Bikes in India",
      description:
        "Electric vehicle coverage for Indian buyers: EV car and e-scooter launches, range tests, charging, subsidies and reviews.",
      keywords: "electric vehicles India, EV cars, electric scooters, EV news, EV reviews",
    },
    categories: ["ev-cars", "ev-bikes"],
  },
];

// `navLabel` is the short label used inside a section's menu.
export const categories = [
  { id: "cars-news", label: "Car News", navLabel: "News", path: "/cars/news", section: "cars", tone: "brand", description: "Latest car news and launches" },
  { id: "cars-reviews", label: "Car Reviews", navLabel: "Reviews", path: "/cars/reviews", section: "cars", tone: "brand", description: "First drives and ownership reviews" },
  { id: "cars-prices", label: "Car Prices", navLabel: "Prices", path: "/cars/prices", section: "cars", tone: "brand", description: "Price updates and variants" },
  { id: "cars-compare", label: "Car Comparisons", navLabel: "Compare", path: "/cars/compare", section: "cars", tone: "brand", description: "Head-to-head comparisons" },
  { id: "motorsport", label: "Motorsport", navLabel: "Motorsport", path: "/motorsport", section: "cars", tone: "red", description: "F1, MotoGP and Indian racing" },

  { id: "bikes-news", label: "Bike News", navLabel: "News", path: "/bikes/news", section: "bikes", tone: "amber", description: "Latest bike news and launches" },
  { id: "bikes-reviews", label: "Bike Reviews", navLabel: "Reviews", path: "/bikes/reviews", section: "bikes", tone: "amber", description: "Bike first rides and reviews" },
  { id: "bikes-prices", label: "Bike Prices", navLabel: "Prices", path: "/bikes/prices", section: "bikes", tone: "amber", description: "Bike price updates" },
  { id: "bikes-compare", label: "Bike Comparisons", navLabel: "Compare", path: "/bikes/compare", section: "bikes", tone: "amber", description: "Bike head-to-head comparisons" },

  { id: "ev-cars", label: "EV Cars", navLabel: "EV Cars", path: "/ev/cars", section: "ev", tone: "emerald", description: "Electric car news and reviews" },
  { id: "ev-bikes", label: "EV Bikes", navLabel: "EV Bikes", path: "/ev/bikes", section: "ev", tone: "emerald", description: "Electric scooters and motorcycles" },

  { id: "buying-guide", label: "Buying Guide", navLabel: "Buying Guide", path: "/buying-guide", section: null, tone: "violet", description: "Expert advice for your next purchase" },
  { id: "insurance", label: "Insurance", navLabel: "Insurance", path: "/insurance", section: null, tone: "sky", description: "Car and bike insurance explained" },
  { id: "accessories", label: "Accessories", navLabel: "Accessories", path: "/accessories", section: null, tone: "violet", description: "Gear, gadgets and car care" },
  { id: "regional", label: "Regional", navLabel: "Regional", path: "/regional", section: null, tone: "teal", description: "State-level news across India" },
];

// Home page rails, in display order. Empty rails are skipped automatically,
// so the home page stays tidy while a category has no posts yet.
export const homeRails = [
  { id: "cars", title: "Cars", path: "/cars", categories: ["cars-news", "cars-reviews", "cars-prices", "cars-compare"] },
  { id: "bikes", title: "Bikes", path: "/bikes", categories: ["bikes-news", "bikes-reviews", "bikes-prices", "bikes-compare"] },
  { id: "ev", title: "Electric", path: "/ev", categories: ["ev-cars", "ev-bikes"], dark: true },
  { id: "motorsport", title: "Motorsport", path: "/motorsport", categories: ["motorsport"] },
  { id: "guides", title: "Guides & Ownership", path: "/buying-guide", categories: ["buying-guide", "insurance", "accessories"] },
  { id: "regional", title: "Across India", path: "/regional", categories: ["regional"] },
];

// ─── Lookups ───────────────────────────────────────────────────────────────
export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));
export const sectionById = Object.fromEntries(sections.map((s) => [s.id, s]));

const categoryByPath = Object.fromEntries(categories.map((c) => [c.path, c]));
const sectionByPath = Object.fromEntries(sections.map((s) => [s.path, s]));

export function getCategory(id) {
  return categoryById[id] || null;
}

export function getSection(id) {
  return sectionById[id] || null;
}

export function getCategoryByPath(pathname) {
  return categoryByPath[normalizePath(pathname)] || null;
}

export function getSectionByPath(pathname) {
  return sectionByPath[normalizePath(pathname)] || null;
}

export function categoriesOfSection(sectionId) {
  return categories.filter((c) => c.section === sectionId);
}

export const standaloneCategories = categories.filter((c) => !c.section);

function normalizePath(pathname = "") {
  const clean = pathname.replace(/\/+$/, "");
  return clean === "" ? "/" : clean;
}

// Tailwind only ships classes it can see in the source, so every tone is
// spelled out in full here rather than built from strings.
export const toneClasses = {
  brand: { text: "text-brand-600", bg: "bg-brand-600", soft: "bg-brand-50 text-brand-700", dot: "bg-brand-500" },
  amber: { text: "text-amber-600", bg: "bg-amber-500", soft: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  emerald: { text: "text-emerald-600", bg: "bg-emerald-600", soft: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  red: { text: "text-red-600", bg: "bg-red-600", soft: "bg-red-50 text-red-700", dot: "bg-red-500" },
  violet: { text: "text-violet-600", bg: "bg-violet-600", soft: "bg-violet-50 text-violet-700", dot: "bg-violet-500" },
  sky: { text: "text-sky-600", bg: "bg-sky-600", soft: "bg-sky-50 text-sky-700", dot: "bg-sky-500" },
  teal: { text: "text-teal-600", bg: "bg-teal-600", soft: "bg-teal-50 text-teal-700", dot: "bg-teal-500" },
};

export function toneOf(categoryId) {
  return toneClasses[categoryById[categoryId]?.tone] || toneClasses.brand;
}
