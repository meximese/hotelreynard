import type { Event } from "@/lib/content/types";
import {
  absoluteSiteUrl,
  seoImageUrl,
  type BusinessDetails,
  type SiteSettings,
} from "./site-settings";

function businessNode(
  details: BusinessDetails | undefined,
  type: "Hotel" | "Restaurant",
  path: string,
) {
  const url = absoluteSiteUrl(path);
  if (!details?.name || !url) return undefined;
  const address = details.address;
  return {
    "@type": type,
    "@id": `${url}#${type.toLowerCase()}`,
    name: details.name,
    url,
    description: details.tagline,
    telephone: details.phone,
    email: details.email,
    address:
      address && Object.values(address).some(Boolean)
        ? {
            "@type": "PostalAddress",
            streetAddress: address.street,
            addressLocality: address.locality,
            addressRegion: address.region,
            postalCode: address.postalCode,
          }
        : undefined,
    sameAs: details.socialLinks?.map(({ url }) => url).filter(Boolean),
  };
}

export function businessStructuredData(settings: SiteSettings) {
  const graph = [
    businessNode(settings.hotel, "Hotel", "/"),
    businessNode(settings.restaurant, "Restaurant", "/restaurant"),
  ].filter(Boolean);
  return graph.length
    ? { "@context": "https://schema.org", "@graph": graph }
    : undefined;
}

export function breadcrumbStructuredData(path: string, title: string) {
  const home = absoluteSiteUrl("/");
  if (!home || path === "/") return undefined;
  const segments = path.split("/").filter(Boolean);
  const items = [
    { name: "Home", item: home },
    ...segments.map((segment, index) => ({
      name:
        index === segments.length - 1
          ? title
          : segment.charAt(0).toUpperCase() + segment.slice(1),
      item: absoluteSiteUrl(`/${segments.slice(0, index + 1).join("/")}`),
    })),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...item,
    })),
  };
}

export function eventStructuredData(event: Event, settings: SiteSettings) {
  const url = absoluteSiteUrl(`/events/${event.slug.current}`);
  if (!url || !event.startDateTime) return undefined;
  const restaurant = event.venueType === "restaurant";
  const location = businessNode(
    restaurant ? settings.restaurant : settings.hotel,
    restaurant ? "Restaurant" : "Hotel",
    restaurant ? "/restaurant" : "/",
  );
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "@id": `${url}#event`,
    url,
    name: event.title,
    description: event.summary,
    startDate: event.startDateTime,
    endDate: event.endDateTime,
    image: seoImageUrl(event.heroImage),
    location,
    eventStatus:
      event.status === "cancelled"
        ? "https://schema.org/EventCancelled"
        : event.status === "scheduled"
          ? "https://schema.org/EventScheduled"
          : undefined,
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
