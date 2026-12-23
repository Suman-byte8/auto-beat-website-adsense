import { Link } from "react-router-dom";
import LazyImage from "./LazyImage";
import { getCategory, toneOf } from "../config/taxonomy";
import { calculateReadingTime, formatReadingTime } from "../utils/readingTime";
import { formatDate } from "../utils/format";

const zoom = "transition-transform duration-500 ease-out group-hover:scale-[1.04]";

export function CategoryLabel({ category, onDark = false, link = false, className = "" }) {
  const cat = getCategory(category);
  const tone = toneOf(category);
  const label = cat?.label || category;
  const content = (
    <>
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
      {label}
    </>
  );
  const cls = `inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] ${
    onDark ? "text-white/80" : tone.text
  } ${className}`;
  return link && cat ? (
    <Link to={cat.path} className={`${cls} hover:underline`}>{content}</Link>
  ) : (
    <span className={cls}>{content}</span>
  );
}

function Meta({ post, onDark = false, withAuthor = false, className = "" }) {
  const readingTime = formatReadingTime(calculateReadingTime(post.content));
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${onDark ? "text-white/70" : "text-ink-500"} ${className}`}>
      {withAuthor && (
        <>
          <span className={`font-semibold ${onDark ? "text-white" : "text-ink-800"}`}>{post.author.name}</span>
          <span aria-hidden>·</span>
        </>
      )}
      <time dateTime={post.date}>{formatDate(post.date)}</time>
      <span aria-hidden>·</span>
      <span>{readingTime}</span>
    </div>
  );
}

/**
 * Post card.
 *   hero        large image with the headline over it (lead story)
 *   overlay     smaller image-with-headline tile
 *   default     image on top, text below
 *   horizontal  image left, text right
 *   compact     small thumbnail + headline (sidebars)
 *   numbered    text-only ranked item
 * `onDark` switches text colours for dark sections.
 */
export default function BlogCard({ post, variant = "default", onDark = false, index, eager = false, showExcerpt = true, headingLevel = "h3" }) {
  const href = `/post/${post.slug}`;
  const Heading = headingLevel;

  if (variant === "hero" || variant === "overlay") {
    const hero = variant === "hero";
    return (
      <article className="group relative isolate overflow-hidden rounded-2xl bg-ink-900 shadow-xl shadow-ink-950/10">
        <Link to={href} className="block">
          <LazyImage
            src={post.featuredImage}
            alt={post.featuredImageAlt}
            eager={eager}
            className={hero ? "aspect-[5/4] sm:aspect-[16/10] lg:aspect-[16/9.5]" : "aspect-[16/11]"}
            imgClassName={zoom}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/0" />
          <div className={`absolute inset-x-0 bottom-0 ${hero ? "p-6 sm:p-8 lg:p-10" : "p-5"}`}>
            <CategoryLabel category={post.category} onDark />
            <Heading
              className={`mt-3 font-display font-extrabold leading-[1.1] text-white text-balance ${
                hero ? "text-2xl sm:text-3xl lg:text-[2.6rem]" : "text-lg sm:text-xl"
              }`}
            >
              {post.title}
            </Heading>
            {hero && post.excerpt && (
              <p className="mt-3 hidden max-w-2xl text-base leading-relaxed text-white/80 sm:line-clamp-2">
                {post.excerpt}
              </p>
            )}
            <Meta post={post} onDark withAuthor={hero} className="mt-4" />
          </div>
        </Link>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className="group grid grid-cols-[7rem_minmax(0,1fr)] items-start gap-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
        <Link to={href} className="block overflow-hidden rounded-xl" tabIndex={-1} aria-hidden>
          <LazyImage src={post.featuredImage} alt={post.featuredImageAlt}className="aspect-[4/3] w-full" imgClassName={zoom} />
        </Link>
        <div className="min-w-0">
          <CategoryLabel category={post.category} onDark={onDark} />
          <Heading className={`mt-1.5 font-display text-base font-bold leading-snug sm:text-lg ${onDark ? "text-white" : "text-ink-950"}`}>
            <Link to={href} className={`line-clamp-3 transition-colors ${onDark ? "hover:text-brand-300" : "hover:text-brand-700"}`}>
              {post.title}
            </Link>
          </Heading>
          {showExcerpt && post.excerpt && (
            <p className={`mt-1.5 hidden text-sm leading-relaxed sm:line-clamp-2 ${onDark ? "text-white/70" : "text-ink-600"}`}>
              {post.excerpt}
            </p>
          )}
          <Meta post={post} onDark={onDark} className="mt-2" />
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group flex items-start gap-3.5">
        <Link to={href} className="block shrink-0 overflow-hidden rounded-lg" tabIndex={-1} aria-hidden>
          <LazyImage src={post.featuredImage} alt={post.featuredImageAlt}className="h-16 w-20" imgClassName={zoom} />
        </Link>
        <div className="min-w-0">
          <CategoryLabel category={post.category} onDark={onDark} />
          <Heading className={`mt-1 font-display text-sm font-bold leading-snug ${onDark ? "text-white" : "text-ink-950"}`}>
            <Link to={href} className={`line-clamp-2 transition-colors ${onDark ? "hover:text-brand-300" : "hover:text-brand-700"}`}>
              {post.title}
            </Link>
          </Heading>
        </div>
      </article>
    );
  }

  if (variant === "numbered") {
    return (
      <article className="group flex items-start gap-4">
        <span className="font-display text-3xl font-extrabold leading-none text-ink-200 transition-colors group-hover:text-brand-500">
          {String(index ?? 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 pt-0.5">
          <CategoryLabel category={post.category} />
          <Heading className="mt-1 font-display text-[0.95rem] font-bold leading-snug text-ink-950">
            <Link to={href} className="line-clamp-3 transition-colors hover:text-brand-700">
              {post.title}
            </Link>
          </Heading>
        </div>
      </article>
    );
  }

  // default
  return (
    <article className="group flex flex-col">
      <Link to={href} className="block overflow-hidden rounded-xl" tabIndex={-1} aria-hidden>
        <LazyImage src={post.featuredImage} alt={post.featuredImageAlt}eager={eager} className="aspect-[16/10] w-full" imgClassName={zoom} />
      </Link>
      <div className="mt-4 flex flex-1 flex-col">
        <CategoryLabel category={post.category} onDark={onDark} />
        <Heading className={`mt-2 font-display text-lg font-bold leading-snug ${onDark ? "text-white" : "text-ink-950"}`}>
          <Link to={href} className={`line-clamp-3 transition-colors ${onDark ? "hover:text-brand-300" : "hover:text-brand-700"}`}>
            {post.title}
          </Link>
        </Heading>
        {showExcerpt && post.excerpt && (
          <p className={`mt-2 line-clamp-2 text-sm leading-relaxed ${onDark ? "text-white/70" : "text-ink-600"}`}>
            {post.excerpt}
          </p>
        )}
        <Meta post={post} onDark={onDark} className="mt-3" />
      </div>
    </article>
  );
}
