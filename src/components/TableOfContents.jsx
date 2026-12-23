import { useEffect, useState } from "react";
import { ListIcon, ChevronDownIcon } from "./Icons";

// Sidebar list of an article's sections; highlights the one being read.
// `collapsible` renders it as a closed disclosure (used above the text on mobile).
export default function TableOfContents({ headings, collapsible = false, className = "" }) {
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (collapsible || headings.length === 0) return;
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings, collapsible]);

  if (headings.length < 2) return null;

  const list = (
    <ol className="space-y-1 border-l border-ink-100">
      {headings.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            className={`-ml-px block border-l-2 py-1.5 pl-4 text-sm leading-snug transition-colors ${
              active === h.id ? "border-brand-600 font-semibold text-brand-700" : "border-transparent text-ink-600 hover:border-ink-300 hover:text-ink-950"
            }`}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (collapsible) {
    return (
      <details className={`group rounded-xl border border-ink-100 bg-ink-50/60 ${className}`}>
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-display text-sm font-bold text-ink-950 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2"><ListIcon className="h-4 w-4 text-brand-600" /> In this article</span>
          <ChevronDownIcon className="h-4 w-4 text-ink-400 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-5 pb-5">{list}</div>
      </details>
    );
  }

  return (
    <nav aria-label="Table of contents" className={className}>
      <p className="mb-4 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-400">
        <ListIcon className="h-4 w-4" /> In this article
      </p>
      {list}
    </nav>
  );
}
