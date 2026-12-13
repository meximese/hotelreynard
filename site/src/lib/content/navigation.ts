import { starterNavigation, validNavigationHref } from "../../../../shared/navigation";
import { resolveSanityLinkHref } from "./links";
import type { SanityLink } from "./types";

interface SanityNavigationLink extends SanityLink {
  _key: string;
  hidden?: boolean | null;
  isRoomPageDisabled?: boolean;
}

export interface SiteNavigation {
  links?: (SanityNavigationLink | null)[] | null;
}

export interface NavigationItem {
  _key: string;
  label: string;
  href: string;
}

export function resolveSiteNavigation(navigation?: SiteNavigation | null): NavigationItem[] {
  if (!navigation) return starterNavigation;

  return (navigation.links ?? []).flatMap((link) => {
    if (!link || link.hidden === true) return [];
    const label = link.label?.trim();
    const href = resolveSanityLinkHref(link)?.trim();
    const hrefType = link.linkType === "external" ? "external" : "relative";
    if (!label || !href || !validNavigationHref(href, hrefType)) return [];
    if (link.linkType === "internal" && link.isRoomPageDisabled) return [];

    return [{ _key: link._key, label, href }];
  });
}
