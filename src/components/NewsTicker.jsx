import { Link } from "react-router-dom";
import { getRecentPosts } from "../config/blogData";

// Scrolling strip of the newest headlines under the header.
export default function NewsTicker() {
  const posts = getRecentPosts(null, 10);
  if (posts.length === 0) return null;

  const row = (hidden) =>
    posts.map((post) => (
      <li key={`${hidden ? "b" : "a"}-${post.slug}`} className="flex shrink-0 items-center gap-6 pr-6">
        <span className="h-1 w-1 rounded-full bg-brand-400" aria-hidden />
        <Link
          to={`/post/${post.slug}`}
          tabIndex={hidden ? -1 : undefined}
          className="whitespace-nowrap text-[0.8rem] font-medium text-ink-700 transition-colors hover:text-brand-700"
        >
          {post.title}
        </Link>
      </li>
    ));

  return (
    <div className="border-b border-ink-100 bg-ink-50/80">
      <div className="mx-auto flex max-w-7xl items-center px-4 sm:px-6 lg:px-8">
        <span className="relative z-10 flex shrink-0 items-center gap-2 bg-ink-50 py-2.5 pr-4 text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-brand-700">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
          </span>
          Latest
        </span>
        <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_92%,transparent)]">
          <div className="flex w-max animate-marquee py-2.5 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
            <ul className="flex">{row(false)}</ul>
            <ul className="flex" aria-hidden>{row(true)}</ul>
          </div>
        </div>
      </div>
    </div>
  );
}
