import { MediaFigure } from "@/components/media-figure";
import type { GalleryItem } from "@/lib/content/types";

export function VerticalGallerySection({
  title,
  images,
}: {
  title?: string;
  images: GalleryItem[];
}) {
  return (
    <div aria-label={title || "Gallery"}>
      <div className="gallery-vertical">
        {images.map((image, index) => (
          <div
            key={image._key || index}
            className={`gallery-vertical__item${image.fullWidth ? " gallery-vertical__item--full" : ""}`}
          >
            <MediaFigure
              media={image}
              alt={`${title || "Gallery"} item ${index + 1}`}
              width={1400}
              height={1100}
              sizes={image.fullWidth ? "100vw" : "(max-width: 767px) 100vw, 50vw"}
              mediaClassName="gallery-image"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
