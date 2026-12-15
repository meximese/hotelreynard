import { MediaFigure } from "@/components/media-figure";
import type { GalleryItem } from "@/lib/content/types";

export function GridGallerySection({
  title,
  images,
}: {
  title?: string;
  images: GalleryItem[];
}) {
  return (
    <div aria-label={title || "Gallery"}>
      <div className="gallery-grid">
        {images.map((image, index) => (
          <div
            key={image._key || index}
            className={`gallery-grid__item${image.fullWidth ? " gallery-grid__item--full" : ""}`}
          >
            <MediaFigure
              media={image}
              alt={`${title || "Gallery"} item ${index + 1}`}
              width={1400}
              height={1100}
              sizes="(max-width: 767px) 100vw, 50vw"
              mediaClassName="gallery-image"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
