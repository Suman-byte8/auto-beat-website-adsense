// Helpers for article HTML. Pure functions, so the prerendered page and the
// hydrated page produce exactly the same markup.

const entities = { amp: "&", nbsp: " ", quot: '"', apos: "'", "#39": "'", rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', ndash: "–", mdash: "—", hellip: "…" };

function decode(text) {
  return text.replace(/&(#?\w+);/g, (m, name) => entities[name] ?? m);
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// Gives every <h2> an id (keeping any it already has) and returns the list of
// headings for the table of contents.
export function prepareArticle(html = "") {
  const used = new Map();
  const headings = [];
  const out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi, (match, attrs = "", inner) => {
    const text = decode(inner.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
    const existing = attrs.match(/\sid=["']([^"']+)["']/i);
    if (existing) {
      headings.push({ id: existing[1], text });
      return match;
    }
    let id = slugify(text) || "section";
    const n = used.get(id) || 0;
    used.set(id, n + 1);
    if (n) id = `${id}-${n + 1}`;
    headings.push({ id, text });
    return `<h2 id="${id}"${attrs}>${inner}</h2>`;
  });
  return { html: out, headings };
}

// Splits article HTML after each closing </p> so ads can sit between paragraphs.
export function splitParagraphs(html = "") {
  return html.split(/(?<=<\/p>)/g).filter((part) => part.trim() !== "");
}
