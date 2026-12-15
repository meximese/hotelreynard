import { stegaClean } from "next-sanity";
import { resolveSectionWidth } from "../../../shared/content-layout";
import { sectionSpacingStyle } from "@/lib/content/section-layout";
import { isLinkedMenu } from "@/components/sections/menu-feed-section";
import { SectionHeader } from "@/components/section-header";
import { SectionArtwork } from "@/components/section-artwork";
import {
  getSectionTextAlignClass,
  sectionHasHeader,
  SectionSwitcher,
} from "@/components/section-switcher";
import { createSanityDataAttribute } from "@/lib/sanity/preview";
import type { Event, PageSection } from "@/lib/content/types";

export function PageSections({
  sections,
  documentId,
  documentType,
  upcomingEvents = [],
  path = "sections",
  nested = false,
}: {
  sections: PageSection[];
  documentId?: string;
  documentType?: string;
  upcomingEvents?: Event[];
  path?: string;
  nested?: boolean;
}) {
  function renderSection(section: PageSection, index: number) {
    if (!section._type || section.hidden) return null;
    if (section._type === "roomFeedBlock" && !section.rooms?.length) return null;
    if (section._type === "offerFeedBlock" && !section.offers?.length) return null;
    if (section._type === "artistFeedBlock" && !section.artists?.length) return null;
    if (section._type === "menuFeedBlock" && !section.menus?.some(isLinkedMenu)) return null;
    if (section._type === "eventFeedBlock" && !upcomingEvents.length) return null;
    const key = section._key || `${section._type}-${index}`;
    const sectionPath = section._sourceId
      ? `sections[_key=="${section._sourceKey}"]`
      : section._key
        ? `${path}[_key=="${section._key}"]`
        : `${path}[${index}]`;
    const sourceId = section._sourceId || documentId;
    const sourceType = section._sourceId ? "reusableSection" : documentType;
    const sectionAttr =
      sourceId && sourceType
        ? createSanityDataAttribute({
            id: sourceId,
            type: sourceType,
            path: [sectionPath],
          })
        : undefined;
    const textAlignClass = getSectionTextAlignClass(section.textAlign);
    const hasHeader = sectionHasHeader(section);
    const header = hasHeader ? (
      <SectionHeader
        eyebrow={section.eyebrow}
        title={section.title}
        alignClassName={textAlignClass}
      />
    ) : null;

    return (
      <section
        key={key}
        className={`section page-section ${
          section._type === "galleryBlock" ? "gallery-section" : ""
        }`.trim()}
        id={stegaClean(section.anchor) || undefined}
        style={sectionSpacingStyle(section.spacing)}
        data-content-width={resolveSectionWidth(
          stegaClean(section.contentWidth),
        )}
        data-sanity={sectionAttr}
        data-has-artwork={section.artwork?.length ? true : undefined}
        data-artwork-overflow={
          section.clipArtwork === false ? "visible" : undefined
        }
      >
        <SectionArtwork artwork={section.artwork} />
        {section._type === "imageTextBlock" ? null : header}
        <SectionSwitcher
          section={section}
          documentId={sourceId}
          documentType={sourceType}
          sectionPath={sectionPath}
          upcomingEvents={upcomingEvents}
          header={section._type === "imageTextBlock" ? header : undefined}
        />
      </section>
    );
  }

  // Preserve the original section indices for Studio while sharing columns between adjacent menus.
  const blocks = [];
  for (let index = 0; index < sections.length; index++) {
    const section = sections[index];
    if (section._type !== "menuSection" || nested) {
      blocks.push(renderSection(section, index));
      continue;
    }

    const menus = [renderSection(section, index)];
    while (sections[index + 1]?._type === "menuSection") {
      index++;
      menus.push(renderSection(sections[index], index));
    }
    if (menus.some(Boolean)) {
      blocks.push(
        <section className="page-section menu-sections" key={section._key || index}>
          {menus}
        </section>,
      );
    }
  }

  return (
    <div className={`page-sections${nested ? " page-sections--nested" : ""}`}>
      {blocks}
    </div>
  );
}
