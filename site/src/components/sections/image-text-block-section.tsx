import type { ReactNode } from "react";
import { MediaFigure } from "@/components/media-figure";
import { CtaActions } from "@/components/cta-actions";
import { BuiText } from "@/components/ui/typography";
import type { PageSection } from "@/lib/content/types";

export function ImageTextBlockSection({
  section,
  textAlignClass,
  header,
}: {
  section: PageSection;
  textAlignClass: string;
  header?: ReactNode;
}) {
  return (
    <div
      className="split-feature"
      data-layout={section.layout || "imageLeft"}
      data-vertical-align={section.verticalAlign || "center"}
    >
      <MediaFigure
        media={section.media}
        alt={section.title}
        sizes="(max-width: 767px) 100vw, 500px"
        className="split-feature__media"
      />
      <div className={`section__content split-feature__copy ${textAlignClass}`.trim()}>
        {header}
        {section.body ? <BuiText>{section.body}</BuiText> : null}
        <CtaActions actions={section.callsToAction} variant="inline" />
      </div>
    </div>
  );
}
