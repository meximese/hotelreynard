import { SanityImageView } from "@/components/sanity-image";
import { MediaVideo } from "@/components/media-video";
import type { SanityImage, SanityMedia } from "@/lib/content/types";
import { urlFor } from "@/lib/sanity/image";

export function hasMedia(media?: SanityMedia): media is SanityMedia {
  return Boolean(media?.videoUrl || media?.asset?._ref);
}

export function MediaFigure({
  media,
  mobileImage,
  alt,
  className = "",
  mediaClassName = "",
  width = 1400,
  height = 1000,
  sizes = "100vw",
}: {
  media?: SanityMedia;
  mobileImage?: SanityImage;
  alt?: string;
  className?: string;
  mediaClassName?: string;
  width?: number;
  height?: number;
  sizes?: string;
}) {
  if (!hasMedia(media)) return null;

  const assetClassName = `image-figure__image ${mediaClassName}`.trim();
  return (
    <figure className={`image-figure ${className}`.trim()}>
      {media.videoUrl ? (
        <MediaVideo
          key={media.videoUrl}
          src={media.videoUrl}
          poster={
            media.asset?._ref
              ? urlFor(media).width(width).fit("max").auto("format").url()
              : undefined
          }
          label={media.alt || media.caption || alt || "Video"}
          className={assetClassName}
          autoplay={media.autoplay}
          loop={media.loop}
          muted={media.muted}
          controls={media.controls}
        />
      ) : (
        <SanityImageView
          image={media}
          mobileImage={mobileImage}
          alt={media.alt ?? alt}
          width={width}
          height={height}
          sizes={sizes}
          className={assetClassName}
        />
      )}
      {media.caption || media.credit ? (
        <figcaption className="image-figure__caption">
          {media.caption ? <span>{media.caption}</span> : null}
          {media.credit ? (
            <span className="image-figure__credit">{media.credit}</span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
