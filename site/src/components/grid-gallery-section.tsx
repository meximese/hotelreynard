import { ImageFigure } from "@/components/image-figure";
import type { GalleryImage } from "@/lib/content/types";

export function GridGallerySection({
  title,
  images,
}: {
  title?: string;
  images: GalleryImage[];
}) {
  return (
    <div aria-label={title || "Gallery"}>
      <div className="gallery-grid">
        {images.map((image, index) => (
          <div
            key={`${image.asset?._ref || "image"}-${index}`}
            className={`gallery-grid__item${image.fullWidth ? " gallery-grid__item--full" : ""}`}
          >
            <ImageFigure
              image={image}
              alt={image.alt || `${title || "Gallery"} image ${index + 1}`}
              width={1400}
              height={1100}
              sizes="(max-width: 767px) 100vw, 50vw"
              imageClassName="gallery-image"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
