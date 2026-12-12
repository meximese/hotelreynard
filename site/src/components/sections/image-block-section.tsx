import { ImageFigure } from "@/components/image-figure";
import { BuiText } from "@/components/ui/typography";
import type { PageSection } from "@/lib/content/types";

export function ImageBlockSection({ section }: { section: PageSection }) {
  return (
    <div
      className="image-block"
      data-align={section.blockAlign || "center"}
      data-width={section.imageWidth || "full"}
    >
      <ImageFigure
        image={section.media}
        alt={section.title}
        className="image-block__figure"
        sizes="(max-width: 767px) 100vw, 1000px"
      />
      {section.body ? <BuiText className="image-block__copy">{section.body}</BuiText> : null}
    </div>
  );
}
