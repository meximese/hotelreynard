import { cache } from "react";
import { draftMode } from "next/headers";
import { permanentRedirect, redirect } from "next/navigation";
import { hasSanityConfig } from "@/lib/sanity/client";
import { sanityFetch } from "@/lib/sanity/fetch";
import {
  resolveCmsRedirect,
  type CmsRedirect,
} from "../../../../shared/redirects";

export const getCmsRedirects = cache(async (): Promise<CmsRedirect[]> => {
  if (!hasSanityConfig()) return [];
  return sanityFetch<CmsRedirect[]>({
    query: '*[_type == "redirect"]{source, destination, permanent}',
    perspective: "published",
    stega: false,
    tags: ["redirect"],
  });
});

export async function redirectForPath(path: string) {
  if ((await draftMode()).isEnabled) return;
  const target = resolveCmsRedirect(path, await getCmsRedirects());
  if (target?.permanent) permanentRedirect(target.destination);
  if (target) redirect(target.destination);
}
