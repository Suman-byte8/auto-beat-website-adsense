import { Link } from "react-router-dom";
import { ChevronRightIcon } from "./Icons";

// items: [{ label, path }] — the last item (no path) is the current page.
export default function Breadcrumbs({ items, onDark = false, className = "" }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={`flex flex-wrap items-center gap-1.5 text-xs font-medium ${onDark ? "text-white/60" : "text-ink-500"}`}>
        {items.map((crumb, i) => (
          <li key={`${crumb.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 opacity-60" />}
            {crumb.path ? (
              <Link to={crumb.path} className={`transition-colors ${onDark ? "hover:text-white" : "hover:text-brand-700"}`}>
                {crumb.label}
              </Link>
            ) : (
              <span aria-current="page" className={`line-clamp-1 ${onDark ? "text-white" : "text-ink-800"}`}>
                {crumb.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
