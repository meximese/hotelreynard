import type { MetadataRoute } from "next";
import { getSanityClient, hasSanityConfig } from "@/lib/sanity/client";
import { siteOrigin } from "@/lib/seo/site-settings";
import { buildSitemap, type SitemapDocument } from "@/lib/seo/sitemap";
import { selectedHomePageFilter, siteSections } from "../../../shared/content-routes";
import type { CmsRedirect } from "../../../shared/redirects";

export const revalidate = 120;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!origin || !hasSanityConfig()) return [];
  const data = await getSanityClient().fetch<{
    documents: SitemapDocument[];
    redirects: CmsRedirect[];
    noIndex: boolean;
  }>(
    `{
    "documents": *[_type in $types || (${selectedHomePageFilter})]{_id, _type, _updatedAt, slug, section, seo{noIndex}, isPublicPageEnabled},
    "redirects": *[_type == "redirect"]{source, destination, permanent},
    "noIndex": *[_type == "siteSettings" && _id == "siteSettings"][0].seo.noIndex
  }`,
    {
      types: [
        "page",
        ...siteSections.flatMap(({ landingType, detailType }) => [
          landingType,
          detailType,
        ]),
      ],
    },
    {
      perspective: "published",
      stega: false,
      next: { revalidate: 120, tags: ["sanity"] },
    },
  );
  return data.noIndex
    ? []
    : buildSitemap(data.documents, origin, data.redirects);
}
