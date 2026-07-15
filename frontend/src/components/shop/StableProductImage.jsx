import { useState } from "react";

const PLACEHOLDER =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect fill="#f3f4f6" width="400" height="400"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
        fill="#9ca3af" font-family="system-ui,sans-serif" font-size="16">No image</text>
    </svg>`
  );

/**
 * Calm product image: fixed frame, no flashy fallback spam, fades in once.
 */
export default function StableProductImage({
  src,
  alt = "",
  className = "",
  imgClassName = "",
  style,
  onLoad: onLoadProp,
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const showSrc = src && !failed ? src : PLACEHOLDER;

  return (
    <div className={`shop-img-frame ${className}`.trim()}>
      {!loaded && src && !failed ? <span className="shop-img-skeleton" aria-hidden="true" /> : null}
      <img
        src={showSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`shop-img-el ${loaded ? "is-loaded" : ""} ${imgClassName}`.trim()}
        style={style}
        onLoad={(e) => {
          setLoaded(true);
          onLoadProp?.(e);
        }}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
      />
    </div>
  );
}

/** Unique gallery URLs (catalog often stored the same photo twice). */
export function uniqueImageList(images = []) {
  const seen = new Set();
  const out = [];
  for (const img of images) {
    const url = img?.url;
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(img);
  }
  return out;
}
