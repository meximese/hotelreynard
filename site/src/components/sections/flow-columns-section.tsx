import type { CSSProperties } from "react";
import { PageSections } from "@/components/page-sections";
import type { LayoutSectionProps } from "@/components/section-switcher";
import { columnGap } from "@/lib/content/section-layout";
import { flowColumnCounts } from "../../../../shared/content-layout";

export function FlowColumnsSection({
  section,
  upcomingEvents,
  documentId,
  documentType,
  sectionPath,
}: LayoutSectionProps) {
  const count = section.columnCount;
  const style = {
    "--flow-column-count": count && flowColumnCounts.includes(count) ? count : 2,
    "--layout-gap": columnGap(section.gap),
  } as CSSProperties;

  return (
    <div className="flow-columns" style={style}>
      <PageSections
        sections={section.blocks || []}
        documentId={documentId}
        documentType={documentType}
        path={`${sectionPath}.blocks`}
        upcomingEvents={upcomingEvents}
        nested
      />
    </div>
  );
}
