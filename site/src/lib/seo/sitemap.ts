import type { MetadataRoute } from "next";
import {
  documentPath,
  reservedRootSlugs,
  siteSections,
} from "../../../../shared/content-routes";
import {
  normalizeRedirectPath,
  resolveCmsRedirect,
  type CmsRedirect,
} from "../../../../shared/redirects";

export interface SitemapDocument {
  _id: string;
  _type: string;
  _updatedAt?: string;
  slug?: { current?: string };
  section?: string;
  seo?: { noIndex?: boolean };
  isPublicPageEnabled?: boolean;
}

export function buildSitemap(
  documents: SitemapDocument[],
  origin: string,
  redirects: CmsRedirect[] = [],
): MetadataRoute.Sitemap {
  const moved = new Set(
    redirects
      .filter(({ source }) => resolveCmsRedirect(source, redirects))
      .map(({ source }) => normalizeRedirectPath(source)),
  );
  const paths = new Map<string, SitemapDocument[]>();
  for (const document of documents) {
    const path = documentPath(document);
    const landing = siteSections.find(
      ({ landingType }) => landingType === document._type,
    );
    if (
      !path ||
      (landing && document._id !== landing.landingType) ||
      (document._type === "page" &&
        (!document.section || document.section === "root") &&
        reservedRootSlugs.includes(document.slug?.current || ""))
    )
      continue;
    paths.set(path, [...(paths.get(path) || []), document]);
  }
  return [...paths].flatMap(([path, matches]) => {
    const document = matches[0];
    if (
      matches.length !== 1 ||
      document.seo?.noIndex ||
      moved.has(path) ||
      (document._type === "room" && document.isPublicPageEnabled === false)
    )
      return [];
    return [
      { url: new URL(path, origin).href, lastModified: document._updatedAt },
    ];
  });
}
