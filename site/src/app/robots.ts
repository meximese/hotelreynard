import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { siteOrigin } from "@/lib/seo/site-settings";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = siteOrigin();
  const host = (await headers()).get("host");
  if (
    !origin ||
    process.env.NODE_ENV !== "production" ||
    host !== new URL(origin).host
  ) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: `${origin}/sitemap.xml`,
  };
}
