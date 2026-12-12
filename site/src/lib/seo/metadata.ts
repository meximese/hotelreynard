import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { stegaClean } from "next-sanity";
import type { SeoSettings } from "@/lib/content/types";
import {
  absoluteSiteUrl,
  getSiteSettings,
  seoImageUrl,
  siteOrigin,
  type SiteSettings,
} from "./site-settings";

export function metadataForSeo(
  seo?: SeoSettings,
  {
    title,
    path = "/",
    settings = {},
  }: {
    title?: string;
    path?: string;
    settings?: SiteSettings;
  } = {},
): Metadata {
  const clean = stegaClean(seo);
  const defaults = settings.seo;
  const siteTitle = settings.siteTitle || "Hotel Reynard";
  const metaTitle =
    clean?.metaTitle || stegaClean(title) || defaults?.metaTitle || siteTitle;
  const description = clean?.metaDescription || defaults?.metaDescription;
  const image = clean?.openGraphImage || defaults?.openGraphImage;
  const imageUrl = seoImageUrl(image);
  const canonical = absoluteSiteUrl(path);
  return {
    title: metaTitle,
    description,
    alternates: canonical ? { canonical } : undefined,
    robots: {
      index: clean?.noIndex !== true && defaults?.noIndex !== true,
      follow: true,
    },
    openGraph: {
      type: "website",
      siteName: siteTitle,
      title: metaTitle,
      description,
      url: canonical,
      images: imageUrl
        ? [
            {
              url: imageUrl,
              width: 1200,
              height: 630,
              alt: image?.alt || metaTitle,
            },
          ]
        : [],
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title: metaTitle,
      description,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export async function metadataForPage(
  page: { title?: string; seo?: SeoSettings } | null | undefined,
  path: string,
) {
  const metadata = metadataForSeo(page?.seo, {
    title: page?.title,
    path,
    settings: await getSiteSettings(),
  });
  if ((await draftMode()).isEnabled)
    metadata.robots = { index: false, follow: false };
  return metadata;
}

export async function siteMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const origin = siteOrigin();
  const metadata: Metadata = {
    ...metadataForSeo(settings.seo, { settings }),
    alternates: undefined,
    metadataBase: origin ? new URL(origin) : undefined,
  };
  if ((await draftMode()).isEnabled)
    metadata.robots = { index: false, follow: false };
  return metadata;
}
