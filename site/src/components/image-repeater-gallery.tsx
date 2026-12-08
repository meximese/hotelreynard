import { ImageFigure } from "@/components/image-figure";
import type { GalleryImage, PageSection } from "@/lib/content/types";

export function ImageRepeaterGallery({
  images,
  title,
  align = "left",
}: {
  images: GalleryImage[];
  title?: string;
  align?: PageSection["blockAlign"];
}) {
  const visibleImages = images.filter((image) => image.asset?._ref);
  const isMixed =
    visibleImages.length === 2 &&
    (visibleImages[0].size || "big") !== (visibleImages[1].size || "big");

  return (
    <div
      className="image-repeater"
      data-align={align}
      data-mixed={isMixed}
      aria-label={title || "Gallery"}
    >
      {visibleImages.map((image, index) => (
        <div
          className="image-repeater__item"
          data-size={image.size || "big"}
          key={image._key || index}
        >
          <ImageFigure
            image={image}
            alt={`${title || "Gallery"} image ${index + 1}`}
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
