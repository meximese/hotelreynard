import { notFound } from "next/navigation";
import { ContentPageTemplate } from "@/components/page-templates/content-page-template";
import { getGenericPageBySlug, getUpcomingEventsForSections } from "@/lib/content/loaders";
import { metadataForSeo } from "@/lib/seo/metadata";
import { reservedRootSlugs } from "../../../../shared/content-routes";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const page = await getGenericPageBySlug(slug);

  return metadataForSeo(page?.seo);
}

const reservedSlugs = new Set(reservedRootSlugs);

export default async function GenericPage({ params }: PageProps) {
  const { slug } = await params;

  if (!slug || reservedSlugs.has(slug)) {
    notFound();
  }

  const page = await getGenericPageBySlug(slug);

  if (!page) {
    notFound();
  }

  const events = await getUpcomingEventsForSections(page.sections);

  return (
    <ContentPageTemplate page={page} eyebrow="Page" upcomingEvents={events} />
  );
}
