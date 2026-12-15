import { redirectForPath } from "@/lib/seo/redirects";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbStructuredData } from "@/lib/seo/structured-data";
import { notFound } from "next/navigation";
import { ContentPageTemplate } from "@/components/page-templates/content-page-template";
import {
  getGenericPageBySlug,
  getUpcomingEventsForSections,
} from "@/lib/content/loaders";
import { metadataForPage } from "@/lib/seo/metadata";
import { reservedRootSlugs } from "../../../../../shared/content-routes";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const page = await getGenericPageBySlug(slug);

  return metadataForPage(page, `/${slug}`);
}

const reservedSlugs = new Set(reservedRootSlugs);

export default async function GenericPage({ params }: PageProps) {
  const { slug } = await params;
  await redirectForPath(`/${slug}`);

  if (!slug || reservedSlugs.has(slug)) {
    notFound();
  }

  const page = await getGenericPageBySlug(slug);

  if (!page) {
    notFound();
  }

  const events = await getUpcomingEventsForSections(page.sections);

  return (
    <>
      <JsonLd data={breadcrumbStructuredData(`/${slug}`, page.title)} />
      <ContentPageTemplate page={page} eyebrow="Page" upcomingEvents={events} />
    </>
  );
}
