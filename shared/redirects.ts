export interface CmsRedirect {
  source: string;
  destination: string;
  permanent?: boolean;
}

export function normalizeRedirectPath(path: string) {
  return path.replace(/\/+$/, "") || "/";
}

export function validRedirectSource(value: string) {
  return (
    typeof value === "string" &&
    /^\/(?!\/)[^\s?#\\]*$/.test(value) &&
    !/^\/(?:api|_next|admin|studio)(?:\/|$)/.test(value) &&
    !/\.[a-z0-9]+$/i.test(value)
  );
}

export function validRedirectDestination(value: string) {
  if (typeof value !== "string") return false;
  if (/\s|\\/.test(value)) return false;
  if (value.startsWith("/")) return !value.startsWith("//");
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Collapse chains and ignore cycles/ambiguous sources instead of redirecting forever. */
export function resolveCmsRedirect(path: string, redirects: CmsRedirect[]) {
  if (typeof path !== "string") return undefined;
  let source = normalizeRedirectPath(path);
  let result: { destination: string; permanent: boolean } | undefined;
  const visited = new Set<string>();
  for (let i = 0; i <= redirects.length; i++) {
    if (visited.has(source)) return undefined;
    visited.add(source);
    const matches = redirects.filter(
      (entry) =>
        validRedirectSource(entry.source) &&
        normalizeRedirectPath(entry.source) === source,
    );
    if (!matches.length) return result;
    if (
      matches.length !== 1 ||
      !validRedirectDestination(matches[0].destination)
    )
      return undefined;
    const entry = matches[0];
    result = {
      destination: entry.destination,
      permanent: (result?.permanent ?? true) && entry.permanent !== false,
    };
    if (!entry.destination.startsWith("/")) return result;
    source = normalizeRedirectPath(
      new URL(entry.destination, "https://redirect.invalid").pathname,
    );
  }
  return undefined;
}
