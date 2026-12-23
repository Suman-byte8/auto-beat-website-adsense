import { Link } from "react-router-dom";
import { Helmet } from "../components/Helmet";
import blogPosts from "../config/blogData";
import imageCredits from "../config/imageCredits.json";

export default function ImageCreditsPage() {
  const credited = blogPosts
    .filter((post) => (post.imageCredit || imageCredits[post.slug]))
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <>
      <Helmet
        title="Image Credits"
        description="Attribution and licence details for any third-party photographs used on AutoBeat.in."
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-ink-900">Image Credits</h1>
        {credited.length === 0 ? (
          <p className="mt-4 text-lg leading-relaxed text-ink-600">
            Articles on AutoBeat.in currently use our own AutoBeat artwork, so no third-party photographs
            need credit at the moment. When we publish photos from other sources, their authors and licences
            will be listed on this page.
          </p>
        ) : (
        <p className="mt-4 text-lg leading-relaxed text-ink-600">
          Article photos on AutoBeat.in are sourced from{" "}
          <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:text-brand-700">
            Wikimedia Commons
          </a>{" "}
          and used under the free licences listed below. Photos are representative: they show the model,
          brand or subject discussed and may not show the exact variant, colour or model year. We thank every
          photographer who shares their work freely.
        </p>
        )}
        <p className="mt-2 text-sm text-ink-500">
          If you are the author of an image and would like the credit changed or the image removed, please{" "}
          <Link to="/contact" className="text-brand-600 hover:text-brand-700">contact us</Link>.
        </p>

        <ul className="mt-10 divide-y divide-ink-200">
          {credited.map((post) => {
            const credit = (post.imageCredit || imageCredits[post.slug]);
            return (
              <li key={post.slug} className="py-4 text-sm">
                <Link to={`/post/${post.slug}`} className="font-semibold text-ink-900 hover:text-brand-600">
                  {post.title}
                </Link>
                <p className="mt-1 text-ink-600">
                  Photo:{" "}
                  <a href={credit.page} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:text-brand-700">
                    {credit.file.replace(/^File:/, "")}
                  </a>{" "}
                  by {credit.author},{" "}
                  {credit.licenseUrl ? (
                    <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer license" className="text-brand-600 hover:text-brand-700">
                      {credit.license}
                    </a>
                  ) : (
                    credit.license
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
