import type { CSSProperties } from "react";
import { stegaClean } from "next-sanity";
import { PageSections } from "@/components/page-sections";
import { rowLayouts, spacingValues } from "../../../../shared/content-layout";
import type { Event, PageSection } from "@/lib/content/types";

export interface SectionEditingContext {
  documentId?: string;
  documentType?: string;
  sectionPath?: string;
}

export function LayoutRowSection({
  section,
  upcomingEvents,
  documentId,
  documentType,
  sectionPath,
}: {
  section: PageSection;
  upcomingEvents: Event[];
} & SectionEditingContext) {
  const layout =
    rowLayouts.find(({ value }) => value === stegaClean(section.layout)) ||
    rowLayouts[1];
  const gap = stegaClean(section.gap);
  const style = {
    "--layout-columns": layout.columns
      .map((width) => `minmax(0, ${width}fr)`)
      .join(" "),
    "--layout-gap":
      gap && Object.hasOwn(spacingValues, gap)
        ? spacingValues[gap]
        : "var(--space-lg)",
  } as CSSProperties;
  return (
    <div
      className="layout-row"
      data-reverse-mobile={section.reverseOnMobile || undefined}
      data-layout={layout.value}
      style={style}
    >
      {section.columns?.map((column, index) => (
        <div
          key={column._key || index}
          className="layout-column"
          data-align={stegaClean(column.verticalAlign) || "top"}
        >
          <PageSections
            sections={column.content || []}
            documentId={documentId}
            documentType={documentType}
            path={`${sectionPath}.columns[_key=="${column._key}"].content`}
            upcomingEvents={upcomingEvents}
            nested
          />
        </div>
      ))}
    </div>
  );
}
