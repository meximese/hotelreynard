import { starterNavigation, validNavigationHref } from "../../../../shared/navigation";
import type { SiteSettings } from "@/lib/seo/site-settings";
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

export interface NavigationMenuData {
  items: NavigationItem[];
  address: string[];
  restaurantHours: {
    entries: { key: string; label: string; hours: string; days?: string; note?: string }[];
    note?: string;
  };
}

const defaultHotelAddress = ["302 Historic Columbia River Highway", "Troutdale, Oregon"];

// Hotel Reynard's published hours on OpenTable: https://www.opentable.com/r/hotel-reynard-troutdale
const defaultRestaurantHours = [
  { key: "weekdays", label: "Monday–Friday", hours: "11 a.m.–10 p.m." },
  { key: "weekends", label: "Saturday–Sunday", hours: "9 a.m.–10 p.m." },
];

export function resolveNavigationMenu(settings: SiteSettings): NavigationMenuData {
  const address = settings.hotel?.address;
  const regionLine = [address?.region?.trim(), address?.postalCode?.trim()].filter(Boolean).join(" ");
  const cityLine = [address?.locality?.trim(), regionLine].filter(Boolean).join(", ");
  const addressLines = [address?.street?.trim() || "", cityLine].filter(Boolean);

  const hours = settings.restaurant?.hours;
  const note = hours?.note?.trim();
  const entries = (hours?.entries ?? []).flatMap((entry, index) => {
    const label = entry?.label?.trim();
    const entryHours = entry?.hours?.trim();
    if (!label || !entryHours) return [];
    return [{
      key: entry._key || String(index),
      label,
      hours: entryHours,
      days: entry.days?.trim(),
      note: entry.note?.trim(),
    }];
  });

  return {
    items: resolveSiteNavigation(settings.navigation),
    address: addressLines.length ? addressLines : defaultHotelAddress,
    restaurantHours: { entries: entries.length || note ? entries : defaultRestaurantHours, note },
  };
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
