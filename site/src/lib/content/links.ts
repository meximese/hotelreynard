import {cleanStegaString} from "@/lib/sanity/preview";
import type {SanityLink} from "./types";
import {documentPath} from "../../../../shared/content-routes";

export function resolveSanityLinkHref(link?: SanityLink | null): string | undefined {
  if (!link) {
    return undefined;
  }

  if ((link.linkType === "relative" || link.linkType === "external") && link.href) {
    return cleanStegaString(link.href);
  }

  if (link.linkType === "internal" && link.reference) {
    const reference = link.reference;
    return documentPath({
      _type: reference._type,
      section: reference.section ? cleanStegaString(reference.section) : undefined,
      slug: reference.slug?.current ? {current: cleanStegaString(reference.slug.current)} : undefined,
    });
  }

  return undefined;
}
