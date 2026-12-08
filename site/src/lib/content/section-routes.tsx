import {notFound} from "next/navigation";
import {ContentPageTemplate} from "@/components/page-templates/content-page-template";
import {MenuLinks} from "@/components/page-templates/menu-links";
import {PageTemplate} from "@/components/page-templates/page-template";
import {metadataForSeo} from "@/lib/seo/metadata";
import {getSection, type SiteSection} from "../../../../shared/content-routes";
import {getSectionChild, getSectionLandingPage, getUpcomingEventsForSections} from "./loaders";

export interface SectionChildProps {
  params: Promise<{slug: string}>;
}

export async function sectionLandingMetadata(section: SiteSection) {
  const page = await getSectionLandingPage(section);
  return metadataForSeo(page.seo);
}

export async function SectionLandingRoute({section}: {section: SiteSection}) {
  const page = await getSectionLandingPage(section);
  const events = await getUpcomingEventsForSections(page.sections);
  return (
    <ContentPageTemplate page={page} eyebrow={getSection(section).title} upcomingEvents={events}>
      {section === "restaurant" && page.menus?.length ? <MenuLinks menus={page.menus} /> : null}
    </ContentPageTemplate>
  );
}

export async function sectionChildMetadata(section: SiteSection, params: SectionChildProps["params"]) {
  const {slug} = await params;
  const document = await getSectionChild(section, slug);
  return metadataForSeo(document?.seo);
}

export async function SectionChildRoute({section, params}: SectionChildProps & {section: SiteSection}) {
  const {slug} = await params;
  const document = await getSectionChild(section, slug);
  if (!document || (document._type === "room" && document.isPublicPageEnabled === false)) {
    notFound();
  }
  const events = document._type === "page" || document._type === "artist" || document._type === "offer"
    ? await getUpcomingEventsForSections(document.sections)
    : [];
  return <PageTemplate document={document} upcomingEvents={events} />;
}
