import { useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "../components/Helmet";
import JsonLd from "../components/JsonLd";
import { AdGroup } from "../components/AdUnit";
import { articleAdLayout } from "../config/adsConfig";
import { getPostBySlug, getRecentPosts } from "../config/blogData";
import { getCategory, getSection } from "../config/taxonomy";
import { formatReadingTime } from "../utils/readingTime";
import { usePostContent } from "../utils/postContent";
import { formatDate } from "../utils/format";
import { prepareArticle } from "../utils/article";
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  formatDateForSchema,
  getFullUrl,
} from "../services/seoService";
import AuthorBio from "../components/AuthorBio";
import RelatedPosts from "../components/RelatedPosts";
import LazyImage from "../components/LazyImage";
import ArticleBody from "../components/ArticleBody";
import Breadcrumbs from "../components/Breadcrumbs";
import ShareButtons from "../components/ShareButtons";
import ReadingProgress from "../components/ReadingProgress";
import TableOfContents from "../components/TableOfContents";
import BlogCard, { CategoryLabel } from "../components/BlogCard";
import { ClockIcon, RefreshIcon } from "../components/Icons";
import imageCredits from "../config/imageCredits.json";
import noImage from "../assets/no-image.png";
import NotFoundPage from "./NotFoundPage";

function Avatar({ author }) {
  const [src, setSrc] = useState(author.avatar || noImage);
  return (
    <img src={src} alt="" onError={() => setSrc(noImage)} className="h-11 w-11 shrink-0 rounded-full bg-ink-100 object-cover ring-2 ring-white shadow" loading="lazy" />
  );
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getPostBySlug(slug || "");
  const articleRef = useRef(null);
  // Article text is not in the bundle: see utils/postContent.js
  const { html: articleHtml, status: contentStatus } = usePostContent(post ? post.slug : "");
  const prepared = useMemo(() => prepareArticle(articleHtml), [articleHtml]);

  if (!post) return <NotFoundPage />;

  const formattedDate = formatDate(post.date, "long");
  // Only show "Updated" when it falls on a later day than publication.
  const modifiedLabel = post.dateModified ? formatDate(post.dateModified, "long") : "";
  const hasLastUpdated = Boolean(modifiedLabel) && modifiedLabel !== formattedDate;
  const formattedLastUpdated = hasLastUpdated ? modifiedLabel : null;
  const readingTime = formatReadingTime(post.readingMinutes);
  const imageCredit = post.imageCredit || imageCredits[post.slug];

  const category = getCategory(post.category);
  const section = getSection(category?.section);

  const breadcrumbs = [{ label: "Home", path: "/" }];
  if (section) breadcrumbs.push({ label: section.label, path: section.path });
  breadcrumbs.push({ label: category?.label || post.category, path: category?.path || "/" });
  breadcrumbs.push({ label: post.title, path: "" });

  const articleSchema = generateArticleSchema(post, {
    isNewsArticle: post.category.includes("news"),
    isReview: post.category.includes("review"),
  });
  const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbs);

  // Split content at paragraph markers to insert ads (same positions as before the redesign)
  const paragraphs = prepared.html.split(/(?<=<\/p>)/g);
  const chunks = [];
  paragraphs.forEach((para, index) => {
    chunks.push({ type: "content", content: para });
    if (index === 1) {
      // After first paragraph: Medium Rectangle
      chunks.push({ type: "ad", adId: articleAdLayout[2] });
    }
    if (index === Math.floor(paragraphs.length / 2)) {
      // Mid-content: Leaderboards
      chunks.push({ type: "ad", adId: "mid-content-group" });
    }
  });

  const shareUrl = getFullUrl(`/post/${post.slug}`);
  const latest = getRecentPosts(post.slug, 4);

  return (
    <>
      <Helmet
        title={post.title}
        description={post.excerpt}
        ogImage={post.featuredImage?.startsWith("/") ? getFullUrl(post.featuredImage) : post.featuredImage}
        ogType="article"
        author={post.author.name}
        publishedDate={formatDateForSchema(post.date)}
        modifiedDate={formatDateForSchema(post.dateModified || post.date)}
        keywords={post.tags.slice(0, 5).join(", ")}
      />
      <JsonLd schemas={[articleSchema, breadcrumbSchema]} />
      <ReadingProgress targetRef={articleRef} />

      <article ref={articleRef} className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <Breadcrumbs items={breadcrumbs} />

        {/* Article header */}
        <header className="mt-8 max-w-4xl">
          <CategoryLabel category={post.category} link />
          <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-[1.1] text-ink-950 text-balance sm:text-5xl lg:text-[3.4rem]">
            {post.title}
          </h1>
          {post.excerpt && <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-600 sm:text-xl">{post.excerpt}</p>}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 border-y border-ink-100 py-5">
            <div className="flex items-center gap-3">
              <Avatar author={post.author} />
              <div className="text-sm">
                <p className="font-semibold text-ink-950">
                  By{" "}
                  {post.author.url ? (
                    <Link to={post.author.url} className="hover:text-brand-700">{post.author.name}</Link>
                  ) : (
                    post.author.name
                  )}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-ink-500">
                  <time dateTime={post.date}>{formattedDate}</time>
                  <span aria-hidden>·</span>
                  <span className="inline-flex items-center gap-1"><ClockIcon className="h-3.5 w-3.5" />{readingTime}</span>
                  {hasLastUpdated && (
                    <>
                      <span aria-hidden>·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <RefreshIcon className="h-3.5 w-3.5" />
                        Updated <time dateTime={post.dateModified}>{formattedLastUpdated}</time>
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>
            <ShareButtons url={shareUrl} title={post.title} />
          </div>
        </header>

        {/* Featured image (with licence attribution for Wikimedia Commons photos) */}
        <figure className="mt-8">
          <LazyImage
            src={post.featuredImage}
            alt={post.featuredImageAlt}
            className="aspect-[16/9] w-full rounded-2xl shadow-xl shadow-ink-950/10"
            eager
          />
          {imageCredit && (
            <figcaption className="mt-3 text-xs text-ink-500">
              {imageCredit.caption ? `${imageCredit.caption}. Photo: ` : "Representative photo: "}
              <a href={imageCredit.page} target="_blank" rel="noopener noreferrer" className="underline decoration-ink-200 underline-offset-2 hover:text-brand-700">
                {imageCredit.author}
              </a>{" "}
              / Wikimedia Commons,{" "}
              {imageCredit.licenseUrl ? (
                <a href={imageCredit.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline decoration-ink-200 underline-offset-2 hover:text-brand-700">
                  {imageCredit.license}
                </a>
              ) : (
                imageCredit.license
              )}
            </figcaption>
          )}
        </figure>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          {/* Body */}
          <div className="min-w-0 lg:col-span-8">
            <TableOfContents headings={prepared.headings} collapsible className="mb-10 lg:hidden" />

            {contentStatus === "loading" && (
              <div className="max-w-[46rem] animate-pulse space-y-4" aria-busy="true" aria-label="Loading article">
                {[100, 96, 92, 98, 70].map((w, i) => (
                  <div key={i} className="h-4 rounded bg-ink-100" style={{ width: `${w}%` }} />
                ))}
              </div>
            )}
            {contentStatus === "error" && (
              <p className="max-w-[46rem] rounded-xl bg-ink-50 p-5 text-ink-700 ring-1 ring-ink-100">
                This article could not be loaded.{" "}
                <a href={`/post/${post.slug}`} className="font-semibold text-brand-700 underline">Reload the page</a>
              </p>
            )}

            {contentStatus === "ready" && (
            <div className="prose article-body max-w-[46rem]">
              {chunks.map((chunk, i) => {
                if (chunk.type === "ad") {
                  const ids = chunk.adId === "mid-content-group"
                    ? [articleAdLayout[3], articleAdLayout[4], articleAdLayout[5]]
                    : [chunk.adId];
                  return (
                    <div key={`ad-${i}`} className="not-prose my-10 font-sans">
                      <AdGroup adIds={ids} />
                    </div>
                  );
                }
                return (
                  <div key={`content-${i}`}>
                    <ArticleBody html={chunk.content} />
                  </div>
                );
              })}
            </div>
            )}

            {/* Sources the article was reported from (automated posts) */}
            {post.sources.length > 0 && (
              <section aria-labelledby="sources-heading" className="mt-12 max-w-[46rem] rounded-xl bg-ink-50 p-5 ring-1 ring-ink-100">
                <h2 id="sources-heading" className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  Sources
                </h2>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {post.sources.map((src) => (
                    <li key={src} className="truncate">
                      <a
                        href={src}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="text-ink-700 underline decoration-ink-200 underline-offset-2 hover:text-brand-700"
                      >
                        {hostOf(src)}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Tags + share */}
            <div className="mt-12 flex flex-col gap-6 border-t border-ink-100 pt-8 sm:flex-row sm:items-start sm:justify-between">
              {post.tags.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="Tags">
                  {post.tags.map((tag) => (
                    <li key={tag} className="rounded-full bg-ink-50 px-3 py-1 text-xs font-semibold text-ink-600 ring-1 ring-ink-100">
                      #{tag}
                    </li>
                  ))}
                </ul>
              )}
              <ShareButtons url={shareUrl} title={post.title} className="shrink-0" />
            </div>

            <div className="mt-10">
              <AuthorBio author={post.author} />
            </div>

            {/* Ad: Before Footer */}
            <div className="my-12">
              <AdGroup adIds={[articleAdLayout[7]]} />
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4">
            {/* Ad: Skyscraper (desktop) */}
            <AdGroup adIds={[articleAdLayout[6]]} />

            <div className="space-y-10 lg:sticky lg:top-28 lg:mt-10">
              <TableOfContents headings={prepared.headings} className="hidden lg:block" />

              {latest.length > 0 && (
                <div className="hidden lg:block">
                  <p className="mb-5 border-b border-ink-100 pb-3 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-400">Latest on AutoBeat</p>
                  <div className="space-y-5">
                    {latest.map((p) => (
                      <BlogCard key={p.slug} post={p} variant="compact" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </article>

      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <RelatedPosts post={post} />
      </div>
    </>
  );
}
