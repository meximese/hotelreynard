import type {ReactNode} from "react";
import {PageSections} from "@/components/page-sections";
import {PageShell} from "@/components/page-shell";
import type {ContentPage, Event} from "@/lib/content/types";

export function ContentPageTemplate({
  page,
  eyebrow,
  upcomingEvents = [],
  children,
}: {
  page: ContentPage;
  eyebrow: string;
  upcomingEvents?: Event[];
  children?: ReactNode;
}) {
  return (
    <PageShell
      hero={page.hero}
      heroImage={page.heroImage}
      summary={page.summary}
      eyebrow={eyebrow}
      title={page.title}
      pageIntro={page.pageIntro}
      documentId={page._id}
      documentType={page._type}
    >
      {children}
      {page.sections?.length ? (
        <PageSections
          sections={page.sections}
          documentId={page._id}
          documentType={page._type}
          upcomingEvents={upcomingEvents}
        />
      ) : null}
    </PageShell>
  );
}
