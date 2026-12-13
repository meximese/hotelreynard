import { cache } from "react";
import groq from "groq";
import { hasSanityConfig } from "@/lib/sanity/client";
import { sanityFetch } from "@/lib/sanity/fetch";
import { urlFor } from "@/lib/sanity/image";
import type { SiteNavigation } from "@/lib/content/navigation";
import { navigationProjection } from "@/lib/content/projections";
import type { SanityImage, SeoSettings } from "@/lib/content/types";

export interface BusinessDetails {
  name?: string;
  tagline?: string;
  address?: {
    street?: string;
    locality?: string;
    region?: string;
    postalCode?: string;
  };
  phone?: string;
  email?: string;
  hours?: {
    entries?: {
      _key?: string;
      label?: string;
      days?: string;
      hours?: string;
      note?: string;
    }[] | null;
    note?: string;
  } | null;
  socialLinks?: { url?: string }[];
}
export interface SiteSettings {
  siteTitle?: string;
  seo?: SeoSettings;
  hotel?: BusinessDetails;
  restaurant?: BusinessDetails;
  navigation?: SiteNavigation | null;
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!hasSanityConfig()) return {};
  return (
    (await sanityFetch<SiteSettings | null>({
      query: groq`*[_type == "siteSettings" && _id == "siteSettings"][0]{
        siteTitle, seo, hotel, restaurant, ${navigationProjection}
      }`,
      tags: ["siteSettings"],
      stega: false,
    })) || {}
  );
});

export function siteOrigin(): string | undefined {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configured)
    return process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : undefined;
  const url = new URL(configured);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  ) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be an http(s) origin without a path, credentials, query, or fragment.",
    );
  }
  return url.origin;
}

export function absoluteSiteUrl(path: string) {
  const origin = siteOrigin();
  return origin ? new URL(path, origin).href : undefined;
}

export function seoImageUrl(image?: SanityImage) {
  if (!image?.asset?._ref || !hasSanityConfig()) return undefined;
  return urlFor(image).width(1200).height(630).fit("crop").auto("format").url();
}
