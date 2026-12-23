import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { searchPosts, getRecentPosts } from "../config/blogData";
import { categories } from "../config/taxonomy";
import { CategoryLabel } from "./BlogCard";
import LazyImage from "./LazyImage";
import { SearchIcon, CloseIcon, ArrowRightIcon } from "./Icons";
import { formatDate } from "../utils/format";

// Full-screen search over every post. Rendered only while open, so it never
// affects the prerendered HTML.
export default function SearchDialog({ onClose }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const results = useMemo(() => searchPosts(query, 8), [query]);
  const suggestions = useMemo(() => getRecentPosts(null, 5), []);
  const list = query.trim() ? results : suggestions;

  useEffect(() => {
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => setActive(0), [query]);

  const onKeyDown = (e) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, list.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && list[active]) { navigate(`/post/${list[active].slug}`); onClose(); }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-ink-950/60 px-4 pt-[10vh] backdrop-blur-sm" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label="Search articles">
      <div className="w-full max-w-2xl animate-fade-in overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-ink-950/5" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-ink-100 px-5">
          <SearchIcon className="h-5 w-5 shrink-0 text-ink-400" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search cars, bikes, EVs, brands…"
            className="h-16 w-full bg-transparent text-base text-ink-950 placeholder:text-ink-400 focus:outline-none"
            aria-label="Search articles"
          />
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink-700" aria-label="Close search">
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          <p className="px-2 pb-2 pt-1 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-400">
            {query.trim() ? `${results.length} result${results.length === 1 ? "" : "s"}` : "Latest stories"}
          </p>

          {list.length > 0 ? (
            <ul>
              {list.map((post, i) => (
                <li key={post.slug}>
                  <Link
                    to={`/post/${post.slug}`}
                    onClick={onClose}
                    onMouseEnter={() => setActive(i)}
                    className={`flex items-center gap-4 rounded-xl p-2.5 transition-colors ${i === active ? "bg-brand-50" : ""}`}
                  >
                    <LazyImage src={post.featuredImage} alt="" className="h-14 w-20 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <CategoryLabel category={post.category} />
                      <p className="mt-0.5 line-clamp-1 font-display text-sm font-bold text-ink-950">{post.title}</p>
                      <p className="text-xs text-ink-500">{formatDate(post.date)}</p>
                    </div>
                    <ArrowRightIcon className={`h-4 w-4 shrink-0 text-brand-600 transition-opacity ${i === active ? "opacity-100" : "opacity-0"}`} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-2 py-8 text-center text-sm text-ink-500">
              {query.trim() ? <>No articles match “{query}”.</> : "No articles published yet."}
            </p>
          )}

          <div className="mt-2 border-t border-ink-100 px-2 pt-4 pb-2">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-400">Browse</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link key={c.id} to={c.path} onClick={onClose} className="rounded-full border border-ink-100 px-3 py-1.5 text-xs font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700">
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
