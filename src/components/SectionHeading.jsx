import { Link } from "react-router-dom";
import { ArrowRightIcon } from "./Icons";

// Section title with an accent bar and an optional "View all" link.
export default function SectionHeading({ title, eyebrow, href, linkLabel = "View all", onDark = false, as: Tag = "h2", children }) {
  return (
    <div className={`mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b pb-4 ${onDark ? "border-white/10" : "border-ink-100"}`}>
      <div className="flex items-center gap-3">
        <span className="h-7 w-1.5 rounded-full bg-gradient-to-b from-brand-400 to-brand-700" aria-hidden />
        <div>
          {eyebrow && (
            <p className={`text-[0.7rem] font-bold uppercase tracking-[0.16em] ${onDark ? "text-brand-300" : "text-brand-600"}`}>{eyebrow}</p>
          )}
          <Tag className={`font-display text-2xl font-extrabold sm:text-[1.7rem] ${onDark ? "text-white" : "text-ink-950"}`}>{title}</Tag>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {children}
        {href && (
          <Link
            to={href}
            className={`group inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
              onDark ? "text-white/80 hover:text-white" : "text-ink-700 hover:text-brand-700"
            }`}
          >
            {linkLabel}
            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
