export const siteSections = [
  {id: "rooms", title: "Rooms", detailType: "room", landingType: "roomsPage"},
  {id: "offers", title: "Offers", detailType: "offer", landingType: "offersPage"},
  {id: "restaurant", title: "Restaurant", detailType: "menu", landingType: "restaurantPage"},
  {id: "events", title: "Events", detailType: "event", landingType: "eventsPage"},
  // Keep the existing document type and ID so artist landing content is preserved.
  {id: "artists", title: "Artists", detailType: "artist", landingType: "artworkPage"},
] as const;

export type SiteSection = (typeof siteSections)[number]["id"];
export type PageParent = SiteSection | "root";

// Keep the original home page live until an editor publishes a selection.
export const selectedHomePageFilter = `_type == "homePage" && _id == coalesce(
  *[_type == "homeSettings" && _id == "homeSettings" && homePage->_type == "homePage"][0].homePage._ref,
  "homePage"
)`;

export const reservedRootSlugs: readonly string[] = [
  ...siteSections.map((section) => section.id),
  "api", "artwork", "menus", "_next", "admin", "studio", "sitemap.xml", "robots.txt",
];

export function getSection(section: SiteSection) {
  return siteSections.find((item) => item.id === section)!;
}

export function documentPath(document: {
  _type: string;
  slug?: {current?: string};
  section?: string;
}): string | undefined {
  if (document._type === "homePage") return "/";

  const landing = siteSections.find((section) => section.landingType === document._type);
  if (landing) return `/${landing.id}`;

  const slug = document.slug?.current;
  if (!slug) return undefined;

  const detail = siteSections.find((section) => section.detailType === document._type);
  if (detail) return `/${detail.id}/${slug}`;

  if (document._type === "page") {
    if (!document.section || document.section === "root") return `/${slug}`;
    if (siteSections.some((section) => section.id === document.section)) {
      return `/${document.section}/${slug}`;
    }
  }

  return undefined;
}
