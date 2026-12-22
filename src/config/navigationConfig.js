// Header navigation, derived from taxonomy.js so menus never drift from routes.
import { sections, categoriesOfSection, categoryById } from "./taxonomy";

const toChild = (c) => ({ id: c.id, label: c.navLabel, path: c.path, description: c.description });

// Categories with their own top-level link are left out of the section menus.
const topLevel = new Set(["motorsport", "buying-guide"]);

const navigationConfig = [
  // Cars, Bikes, EV: each opens a menu of its categories plus the hub page
  ...sections.map((s) => ({
    id: s.id,
    label: s.label,
    path: s.path,
    hasDropdown: true,
    tagline: s.tagline,
    children: categoriesOfSection(s.id).filter((c) => !topLevel.has(c.id)).map(toChild),
  })),
  { id: "motorsport", label: "Motorsport", path: "/motorsport", hasDropdown: false, children: [] },
  { id: "buying-guide", label: "Buying Guide", path: "/buying-guide", hasDropdown: false, children: [] },
  {
    id: "more",
    label: "More",
    path: "/insurance",
    hasDropdown: true,
    tagline: "Ownership, gear and news from your state.",
    children: ["insurance", "accessories", "regional"].map((id) => toChild(categoryById[id])),
  },
];

// Small links in the header's top bar and the mobile menu.
export const utilityLinks = [
  { label: "About", path: "/about" },
  { label: "Write for Us", path: "/write-for-us" },
  { label: "Advertise", path: "/advertise" },
  { label: "Contact", path: "/contact" },
];

export default navigationConfig;

export function getAllPaths() {
  const paths = [];
  function traverse(items) {
    for (const item of items) {
      paths.push(item.path);
      if (item.children && item.children.length > 0) traverse(item.children);
    }
  }
  traverse(navigationConfig);
  return paths;
}

export function findNavItem(path) {
  function search(items) {
    for (const item of items) {
      if (item.path === path) return item;
      if (item.children && item.children.length > 0) {
        const found = search(item.children);
        if (found) return found;
      }
    }
    return null;
  }
  return search(navigationConfig);
}
