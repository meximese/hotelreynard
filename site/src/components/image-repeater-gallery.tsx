import { MediaFigure } from "@/components/media-figure";
import type { GalleryItem, PageSection } from "@/lib/content/types";

export function ImageRepeaterGallery({
  images,
  title,
  align = "left",
}: {
  images: GalleryItem[];
  title?: string;
  align?: PageSection["blockAlign"];
}) {
  const isMixed =
    images.length === 2 &&
    (images[0].size || "big") !== (images[1].size || "big");

  return (
    <div
      className="image-repeater"
      data-align={align}
      data-mixed={isMixed}
      aria-label={title || "Gallery"}
    >
      {images.map((image, index) => (
        <div
          className="image-repeater__item"
          data-size={image.size || "big"}
          key={image._key || index}
        >
          <MediaFigure
            media={image}
            alt={`${title || "Gallery"} item ${index + 1}`}
            sizes={
              image.size === "small"
                ? "(max-width: 767px) 64vw, 340px"
                : "(max-width: 767px) 100vw, 600px"
            }
          />
        </div>
      ))}
    </div>
  );
}
