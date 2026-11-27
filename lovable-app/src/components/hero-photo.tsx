import { preload } from "react-dom";
import neighborhood from "@/assets/omnikom-neighborhood.png.asset.json";

/** The neighborhood photo behind the page heroes, as AVIF or WebP at three widths (made by deploy/make-images.py from
    the original PNG, which stays the last fallback). It is at the top of the page, so the HTML preloads it (head F10). */
const set = (ext: string) =>
  [960, 1280, 1672].map((w) => `/img/omnikom-neighborhood-${w}.${ext} ${w}w`).join(", ");

export function HeroPhoto({
  className,
  alt = "",
  sizes = "100vw",
}: {
  className: string;
  alt?: string;
  sizes?: string;
}) {
  preload("/img/omnikom-neighborhood-1672.avif", {
    as: "image",
    type: "image/avif",
    imageSrcSet: set("avif"),
    imageSizes: sizes,
    fetchPriority: "high",
  });
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img className={className} src={neighborhood.url} alt={alt} fetchPriority="high" />
    </picture>
  );
}
