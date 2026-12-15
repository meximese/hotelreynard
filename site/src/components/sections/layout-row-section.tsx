import type { CSSProperties } from "react";
import { stegaClean } from "next-sanity";
import { PageSections } from "@/components/page-sections";
import { columnGap } from "@/lib/content/section-layout";
import { rowLayouts } from "../../../../shared/content-layout";
import type { LayoutSectionProps } from "@/components/section-switcher";

export function LayoutRowSection({
  section,
  upcomingEvents,
  documentId,
  documentType,
  sectionPath,
}: LayoutSectionProps) {
  const layout =
    rowLayouts.find(({ value }) => value === stegaClean(section.layout)) ||
    rowLayouts[1];
  const style = {
    "--layout-columns": layout.columns
      .map((width) => `minmax(0, ${width}fr)`)
      .join(" "),
    "--layout-gap": columnGap(section.gap),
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
