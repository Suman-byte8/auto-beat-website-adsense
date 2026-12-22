import { useState, useEffect, useRef } from "react";
import siteConfig from "../config/siteConfig";

// Missing or broken images fall back to the common post placeholder.
const noImage = siteConfig.defaultPostImage;

// Uses native lazy loading so the <img> is present in prerendered HTML
// (crawlers and Google Images see it) while still deferring offscreen downloads.
export default function LazyImage({
  src,
  alt,
  className = "",
  imgClassName = "",
  width,
  height,
  eager = false,
}) {
  const [imgSrc, setImgSrc] = useState(src || noImage);
  const imgRef = useRef(null);

  useEffect(() => {
    setImgSrc(src || noImage);
  }, [src]);

  // A prerendered image can fail before React hydrates, when onError is not
  // yet attached; catch that case once mounted.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0 && img.currentSrc && !img.currentSrc.endsWith(noImage)) {
      setImgSrc(noImage);
    }
  }, []);

  return (
    <div
      className={`overflow-hidden bg-ink-100 ${className}`}
      style={{ width, height }}
    >
      <img
        ref={imgRef}
        src={imgSrc}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        onError={() => setImgSrc(noImage)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
