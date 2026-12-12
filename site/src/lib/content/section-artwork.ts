import type { CSSProperties } from "react";
import { stegaClean } from "next-sanity";
import {
  artworkPositions,
  type ArtworkImage,
  type ArtworkPlacement,
  type SectionArtworkLayer,
} from "../../../../shared/section-artwork";

const defaults = {
  position: "center",
  width: 100,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
  hidden: false,
} as const;
type ResolvedPlacement = Omit<Required<ArtworkPlacement>, "image"> & {
  image?: ArtworkImage;
};
export type ArtworkPlacements = Record<
  "mobile" | "tablet" | "desktop",
  ResolvedPlacement
>;

function imageWithUrl(image?: ArtworkImage) {
  return image?.asset?.url ? image : undefined;
}

function inheritPlacement(
  base: ResolvedPlacement,
  override?: ArtworkPlacement,
): ResolvedPlacement {
  const fields = Object.fromEntries(
    Object.entries(override || {}).filter(([, value]) => value != null),
  );
  return {
    ...base,
    ...fields,
    image: imageWithUrl(override?.image) || base.image,
  };
}

export function resolveArtworkPlacements(
  artwork: SectionArtworkLayer,
): ArtworkPlacements {
  const clean = stegaClean(artwork);
  const firstImage =
    imageWithUrl(clean.mobile?.image) ||
    imageWithUrl(clean.tablet?.image) ||
    imageWithUrl(clean.desktop?.image);
  const mobile = inheritPlacement(
    { ...defaults, image: firstImage },
    clean.mobile,
  );
  const tablet = inheritPlacement(mobile, clean.tablet);
  const desktop = inheritPlacement(tablet, clean.desktop);
  return { mobile, tablet, desktop };
}

function finite(value: number, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function artworkPlacementStyle(
  placements: ArtworkPlacements,
): CSSProperties {
  const style: Record<string, string> = {};
  for (const breakpoint of ["mobile", "tablet", "desktop"] as const) {
    const placement = placements[breakpoint];
    const anchor =
      artworkPositions.find(({ value }) => value === placement.position) ||
      artworkPositions[4];
    const values = {
      x: anchor.x,
      y: anchor.y,
      tx: anchor.translateX,
      ty: anchor.translateY,
      width: `${Math.min(200, Math.max(1, finite(placement.width, 100)))}%`,
      "offset-x": `${finite(placement.offsetX, 0)}px`,
      "offset-y": `${finite(placement.offsetY, 0)}px`,
      rotation: `${finite(placement.rotation, 0)}deg`,
      display: placement.hidden ? "none" : "block",
    };
    for (const [name, value] of Object.entries(values))
      style[`--artwork-${name}-${breakpoint}`] = value;
  }
  return style as CSSProperties;
}

export function artworkImageUrl(
  image: ArtworkImage | undefined,
  width: number,
) {
  const url = image?.asset?.url;
  // Preserve alpha and aspect ratio; never crop decorative PNG artwork.
  return url?.startsWith("https://cdn.sanity.io/images/")
    ? `${url}?w=${width}&fit=max&auto=format`
    : url;
}
