import { stegaClean } from "next-sanity";
import type { SectionArtworkLayer } from "../../../shared/section-artwork";
import {
  artworkImageUrl,
  artworkPlacementStyle,
  resolveArtworkPlacements,
} from "@/lib/content/section-artwork";

export function SectionArtwork({
  artwork,
}: {
  artwork?: SectionArtworkLayer[];
}) {
  return artwork?.map((item, index) => {
    const placements = resolveArtworkPlacements(item);
    const { mobile, tablet, desktop } = placements;
    if (!mobile.image) return null;
    const mobileDimensions = mobile.image.asset?.metadata?.dimensions;
    const tabletDimensions = tablet.image?.asset?.metadata?.dimensions;
    const desktopDimensions = desktop.image?.asset?.metadata?.dimensions;
    return (
      <div
        key={item._key || index}
        className="section-artwork"
        aria-hidden="true"
        data-layer={
          stegaClean(item.layer) === "foreground" ? "foreground" : "background"
        }
      >
        <picture
          className="section-artwork__image"
          style={artworkPlacementStyle(placements)}
        >
          <source
            media="(min-width: 1024px)"
            srcSet={artworkImageUrl(desktop.image, 2400)}
            width={desktopDimensions?.width}
            height={desktopDimensions?.height}
          />
          <source
            media="(min-width: 768px)"
            srcSet={artworkImageUrl(tablet.image, 1440)}
            width={tabletDimensions?.width}
            height={tabletDimensions?.height}
          />
          <img
            src={artworkImageUrl(mobile.image, 768)}
            width={mobileDimensions?.width}
            height={mobileDimensions?.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>
    );
  });
}
