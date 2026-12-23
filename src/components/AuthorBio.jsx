import { useState } from "react";
import { Link } from "react-router-dom";
import noImage from "../assets/no-image.png";

export default function AuthorBio({ author }) {
  const [imgSrc, setImgSrc] = useState(author.avatar || noImage);

  return (
    <section
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-ink-50 to-white p-6 ring-1 ring-ink-100 sm:p-8"
      aria-label="About the author"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-ink-100 ring-4 ring-white shadow-md">
          <img
            src={imgSrc}
            alt={`${author.name} - Author at AutoBeat.in`}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={() => setImgSrc(noImage)}
          />
        </div>
        <div className="min-w-0">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-brand-600">Written by</p>
          {author.url ? (
            <Link to={author.url} className="mt-1 block font-display text-lg font-bold text-ink-950 transition-colors hover:text-brand-700">
              {author.name}
            </Link>
          ) : (
            <p className="mt-1 font-display text-lg font-bold text-ink-950">{author.name}</p>
          )}
          {author.role && <p className="text-sm text-ink-500">{author.role}</p>}
          <p className="mt-3 text-sm leading-relaxed text-ink-600">{author.bio}</p>
        </div>
      </div>
    </section>
  );
}
