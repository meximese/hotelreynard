import { SanityImageView } from "@/components/sanity-image";
import type { SanityImage } from "@/lib/content/types";

export function ImageFigure({
  image,
  alt,
  className = "",
  imageClassName = "",
  width = 1400,
  height = 1000,
  sizes = "100vw",
}: {
  image?: SanityImage;
  alt?: string;
  className?: string;
  imageClassName?: string;
  width?: number;
  height?: number;
  sizes?: string;
}) {
  if (!image?.asset?._ref) return null;

  return (
    <figure className={`image-figure ${className}`.trim()}>
      <SanityImageView
        image={image}
        alt={image.alt ?? alt}
        width={width}
        height={height}
        sizes={sizes}
        className={`image-figure__image ${imageClassName}`.trim()}
      />
      {image.caption || image.credit ? (
        <figcaption className="image-figure__caption">
          {image.caption ? <span>{image.caption}</span> : null}
          {image.credit ? <span className="image-figure__credit">{image.credit}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
