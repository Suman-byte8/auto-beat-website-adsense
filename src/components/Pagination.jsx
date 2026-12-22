import { Link } from "react-router-dom";
import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";

export default function Pagination({ currentPage, totalPages, basePath }) {
  if (totalPages <= 1) return null;

  const maxVisible = 5;
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  const end = Math.min(totalPages, start + maxVisible - 1);
  start = Math.max(1, end - maxVisible + 1);

  const pages = [];
  for (let i = start; i <= end; i++) pages.push(i);

  // Page 1 is the plain listing URL, so it matches the canonical page.
  const urlFor = (page) => (page === 1 ? basePath : `${basePath}?page=${page}`);
  const cell = "flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors";
  const idle = `${cell} text-ink-600 hover:bg-ink-50 hover:text-ink-950`;

  return (
    <nav className="flex items-center justify-center gap-1 pt-12" aria-label="Pagination">
      {currentPage > 1 && (
        <Link to={urlFor(currentPage - 1)} className={`${idle} gap-1 pr-4`} aria-label="Previous page">
          <ChevronLeftIcon className="h-4 w-4" /> <span className="hidden sm:inline">Prev</span>
        </Link>
      )}

      {start > 1 && (
        <>
          <Link to={urlFor(1)} className={idle}>1</Link>
          {start > 2 && <span className="px-1 text-ink-300">…</span>}
        </>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          to={urlFor(page)}
          className={page === currentPage ? `${cell} bg-ink-950 text-white` : idle}
          aria-current={page === currentPage ? "page" : undefined}
        >
          {page}
        </Link>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="px-1 text-ink-300">…</span>}
          <Link to={urlFor(totalPages)} className={idle}>{totalPages}</Link>
        </>
      )}

      {currentPage < totalPages && (
        <Link to={urlFor(currentPage + 1)} className={`${idle} gap-1 pl-4`} aria-label="Next page">
          <span className="hidden sm:inline">Next</span> <ChevronRightIcon className="h-4 w-4" />
        </Link>
      )}
    </nav>
  );
}
