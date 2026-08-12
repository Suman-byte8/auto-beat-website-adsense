import { useParams, Link } from "react-router-dom";
import { Helmet } from "../components/Helmet";
import JsonLd from "../components/JsonLd";
import { AdGroup } from "../components/AdUnit";
import { articleAdLayout } from "../config/adsConfig";
import { getPostBySlug, categoryNames, categoryParents } from "../config/blogData";
import { calculateReadingTime, formatReadingTime } from "../utils/readingTime";
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  formatDateForSchema,
  getFullUrl,
} from "../services/seoService";
import AuthorBio from "../components/AuthorBio";
import RelatedPosts from "../components/RelatedPosts";
import LazyImage from "../components/LazyImage";
import MuiTableRenderer from "../components/MuiTableRenderer";
import XIcon from '@mui/icons-material/X';
import FacebookIcon from '@mui/icons-material/Facebook';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import EmailIcon from '@mui/icons-material/Email';

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getPostBySlug(slug || "");

  if (!post) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900">Post Not Found</h1>
        <p className="mt-4 text-gray-600">
          The article you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          Back to Home
        </Link>
      </main>
    );
  }

  const formattedDate = new Date(post.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const hasLastUpdated =
    post.dateModified && post.dateModified !== post.date;

  const formattedLastUpdated = hasLastUpdated
    ? new Date(post.dateModified).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const readingTime = formatReadingTime(calculateReadingTime(post.content));

  const categoryLabel =
    categoryNames[post.category] || post.category;
  const parentCategory = categoryParents[post.category];

  // Map category IDs to their valid URL paths
  const categoryToPaths = {
    "cars-news": "/cars/news",
    "cars-reviews": "/cars/reviews",
    "cars-prices": "/cars/prices",
    "cars-compare": "/cars/compare",
    "bikes-news": "/bikes/news",
    "bikes-reviews": "/bikes/reviews",
    "bikes-prices": "/bikes/prices",
    "bikes-compare": "/bikes/compare",
    "ev-cars": "/ev/cars",
    "ev-bikes": "/ev/bikes",
    "buying-guide": "/buying-guide",
    "insurance": "/insurance",
    "accessories": "/accessories",
    "regional": "/regional",
    "motorsport": "/cars/news",
  };

  const parentCategoryPaths = {
    cars: "/cars/news",
    bikes: "/bikes/news",
    ev: "/ev/cars",
  };

  const breadcrumbs = [
    { label: "Home", path: "/" },
  ];
  if (parentCategory) {
    breadcrumbs.push({
      label: parentCategory.charAt(0).toUpperCase() + parentCategory.slice(1),
      path: parentCategoryPaths[parentCategory] || `/${parentCategory}`,
    });
  }
  breadcrumbs.push({
    label: categoryLabel,
    path: categoryToPaths[post.category] || `/${post.category}`,
  });
  breadcrumbs.push({ label: post.title, path: "" });

  // Generate structured data schemas
  const articleSchema = generateArticleSchema(post, {
    isNewsArticle: post.category.includes("news"),
    isReview: post.category.includes("review"),
  });
  const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbs);

  // Split content at paragraph markers to insert ads
  const paragraphs = post.content.split(/(?<=<\/p>)/g);
  const chunks = [];

  paragraphs.forEach((para, index) => {
    chunks.push({ type: "content", content: para });

    // Insert ads at strategic positions
    if (index === 1) {
      // After first paragraph: Medium Rectangle
      chunks.push({ type: "ad", adId: articleAdLayout[2] });
    }
    if (index === Math.floor(paragraphs.length / 2)) {
      // Mid-content: Leaderboards
      chunks.push({ type: "ad", adId: "mid-content-group" });
    }
  });

  const shareUrl = window.location.href;
  const shareTitle = post.title;

  return (
    <>
      <Helmet
        title={post.title}
        description={post.excerpt}
        ogImage={post.featuredImage}
        ogType="article"
        author={post.author.name}
        publishedDate={formatDateForSchema(post.date)}
        modifiedDate={formatDateForSchema(post.dateModified || post.date)}
        keywords={post.tags.slice(0, 5).join(", ")}
      />

      <JsonLd schemas={[articleSchema, breadcrumbSchema]} />

      {/* Ad: Top Banner (desktop) + Mobile Banner */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <AdGroup adIds={[articleAdLayout[0], articleAdLayout[1]]} />
      </div>

      <article className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          {breadcrumbs.map((crumb, i) => (
            <span key={crumb.label} className="flex items-center gap-2">
              {i > 0 && (
                <svg
                  className="h-4 w-4 flex-shrink-0 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              )}
              {crumb.path ? (
                <Link
                  to={crumb.path}
                  className="transition-colors hover:text-blue-600"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-medium text-gray-900 line-clamp-1">
                  {crumb.label}
                </span>
              )}
            </span>
          ))}
        </nav>

        <div className="grid gap-8 lg:grid-cols-4">
          {/* Main Article */}
          <div className="lg:col-span-3">
            {/* Article Header */}
            <header className="mb-8">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                  {categoryLabel}
                </span>
                {post.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                {post.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                <span className="font-medium text-gray-700">
                  {post.author.name}
                </span>
                <span className="h-1 w-1 rounded-full bg-gray-300" />
                <time dateTime={post.date}>{formattedDate}</time>
                {hasLastUpdated && (
                  <>
                    <span className="h-1 w-1 rounded-full bg-gray-300" />
                    <span className="flex items-center gap-1 text-green-700">
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Updated <time dateTime={post.dateModified}>{formattedLastUpdated}</time>
                    </span>
                  </>
                )}
                <span className="h-1 w-1 rounded-full bg-gray-300" />
                <span className="flex items-center gap-1 text-gray-500">
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {readingTime}
                </span>
              </div>
            </header>

            {/* Featured Image */}
            <div className="mb-8 overflow-hidden rounded-xl">
              <LazyImage
                src={post.featuredImage}
                alt={post.featuredImageAlt}
                className="aspect-[16/9] w-full"
              />
            </div>

            {/* Article Content with Embedded Ads */}
            <div className="prose prose-lg max-w-none">
              {chunks.map((chunk, i) => {
                if (chunk.type === "ad") {
                  if (chunk.adId === "mid-content-group") {
                    return (
                      <div key={`ad-${i}`} className="my-8 not-prose">
                        <AdGroup
                          adIds={[
                            articleAdLayout[3],
                            articleAdLayout[4],
                            articleAdLayout[5],
                          ]}
                        />
                      </div>
                    );
                  }
                  return (
                    <div key={`ad-${i}`} className="my-8 not-prose">
                      <AdGroup adIds={[chunk.adId]} />
                    </div>
                  );
                }
                return (
                  <div key={`content-${i}`} className="prose-table-container overflow-x-auto">
                    <MuiTableRenderer htmlContent={chunk.content || ""} />
                  </div>
                );
              })}
            </div>

            {/* Tags */}
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-gray-200 pt-6">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Author Bio */}
            <div className="mt-8">
              <AuthorBio author={post.author} />
            </div>

            {/* Ad: Before Footer */}
            <div className="my-8">
              <AdGroup adIds={[articleAdLayout[7]]} />
            </div>

            {/* Related Posts */}
            <RelatedPosts post={post} />
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Ad: Rectangle */}
            <AdGroup adIds={[articleAdLayout[2]]} />

            {/* Ad: Skyscraper (desktop) */}
            <AdGroup adIds={[articleAdLayout[6]]} />

            {/* Article Info Widget */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
                Article Info
              </h3>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="font-medium text-gray-700">Category</dt>
                  <dd>
                    <Link
                      to={`/category/${post.category}`}
                      className="text-blue-600 hover:text-blue-700"
                    >
                      {categoryLabel}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-700">Published</dt>
                  <dd className="text-gray-600">{formattedDate}</dd>
                </div>
                {hasLastUpdated && (
                  <div>
                    <dt className="font-medium text-gray-700">Last Updated</dt>
                    <dd className="text-gray-600">
                      <time dateTime={post.dateModified}>{formattedLastUpdated}</time>
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="font-medium text-gray-700">Reading Time</dt>
                  <dd className="text-gray-600">{readingTime}</dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-700">Author</dt>
                  <dd className="text-gray-600">{post.author.name}</dd>
                </div>
              </dl>
            </div>

            {/* Share Widget */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
                Share This Post
              </h3>
              <div className="flex flex-wrap gap-3">
                {/* X (formerly Twitter) */}
                <button
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-white transition-all hover:scale-110 hover:shadow-lg"
                  aria-label="Share on X"
                  onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`, '_blank')}
                >
                  <XIcon fontSize="small" />
                </button>

                {/* Facebook */}
                <button
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1877F2] text-white transition-all hover:scale-110 hover:shadow-lg"
                  aria-label="Share on Facebook"
                  onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank')}
                >
                  <FacebookIcon fontSize="small" />
                </button>

                {/* WhatsApp */}
                <button
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white transition-all hover:scale-110 hover:shadow-lg"
                  aria-label="Share on WhatsApp"
                  onClick={() => window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareTitle + " " + shareUrl)}`, '_blank')}
                >
                  <WhatsAppIcon fontSize="small" />
                </button>

                {/* Email */}
                <button
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-500 text-white transition-all hover:scale-110 hover:shadow-lg hover:bg-gray-600"
                  aria-label="Share via Email"
                  onClick={() => window.location.href = `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent("Check out this article: " + shareUrl)}`}
                >
                  <EmailIcon fontSize="small" />
                </button>
              </div>
            </div>
            
          </aside>
        </div>
      </article>
    </>
  );
}
