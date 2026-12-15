import { hasMedia } from "@/components/media-figure";
import { CustomGallerySection } from "@/components/custom-gallery-section";
import { GridGallerySection } from "@/components/grid-gallery-section";
import { ImageRepeaterGallery } from "@/components/image-repeater-gallery";
import { StickyScrollGallery } from "@/components/sticky-scroll-gallery";
import { VerticalGallerySection } from "@/components/vertical-gallery-section";
import type { PageSection } from "@/lib/content/types";

export function GalleryBlockSection({
  section,
}: {
  section: PageSection;
}) {
  const images = section.images?.filter(hasMedia);
  if (!images?.length) {
    return null;
  }

  if (section.displayMode === "stickyScroll") {
    return (
      <StickyScrollGallery
        title={section.title}
        images={images}
        showGalleryProgress={section.showGalleryProgress}
      />
    );
  }

  if (section.displayMode === "repeater") {
    return <ImageRepeaterGallery title={section.title} images={images} align={section.blockAlign} />;
  }

  if (section.displayMode === "vertical") {
    return <VerticalGallerySection title={section.title} images={images} />;
  }

  if (section.displayMode === "custom") {
    return <CustomGallerySection title={section.title} images={images} />;
  }

  return <GridGallerySection title={section.title} images={images} />;
}
