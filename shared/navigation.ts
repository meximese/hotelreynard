import { siteSections } from "./content-routes";

export const starterNavigation = siteSections.map(({ id, title }) => ({
  _key: id,
  label: title,
  href: `/${id}`,
}));

export function validNavigationHref(href: string, type: "relative" | "external") {
  if (/\s|\\/.test(href)) return false;
  if (type === "relative") return href.startsWith("/") && !href.startsWith("//");

  if (!/^https?:\/\//i.test(href)) return false;
  try {
    const url = new URL(href);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}
