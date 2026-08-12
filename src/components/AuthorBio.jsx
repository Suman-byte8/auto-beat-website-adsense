import { useState } from "react";
import { Link } from "react-router-dom";
import noImage from "../assets/no-image.png";

export default function AuthorBio({ author }) {
  const [imgSrc, setImgSrc] = useState(author.avatar || noImage);

  return (
    <div
      className="flex items-start gap-4 rounded-xl border border-gray-200 bg-gray-50 p-6"
      role="region"
      aria-label="About the author"
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-gray-200">
        <img
          src={imgSrc}
          alt={`${author.name} - Author at AutoBeat.in`}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setImgSrc(noImage)}
        />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Written by
        </p>
        {author.url ? (
          <Link
            to={author.url}
            className="mt-0.5 text-sm font-bold text-gray-900 hover:text-blue-600 transition-colors"
          >
            {author.name}
          </Link>
        ) : (
          <p className="mt-0.5 text-sm font-bold text-gray-900">{author.name}</p>
        )}
        {author.role && (
          <p className="text-xs text-gray-500">{author.role}</p>
        )}
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          {author.bio}
        </p>
      </div>
    </div>
  );
}
