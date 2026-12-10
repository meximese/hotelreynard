export const artworkPositions = [
  {
    title: "Top left",
    value: "topLeft",
    x: "0%",
    y: "0%",
    translateX: "0%",
    translateY: "0%",
  },
  {
    title: "Top center",
    value: "topCenter",
    x: "50%",
    y: "0%",
    translateX: "-50%",
    translateY: "0%",
  },
  {
    title: "Top right",
    value: "topRight",
    x: "100%",
    y: "0%",
    translateX: "-100%",
    translateY: "0%",
  },
  {
    title: "Center left",
    value: "centerLeft",
    x: "0%",
    y: "50%",
    translateX: "0%",
    translateY: "-50%",
  },
  {
    title: "Center",
    value: "center",
    x: "50%",
    y: "50%",
    translateX: "-50%",
    translateY: "-50%",
  },
  {
    title: "Center right",
    value: "centerRight",
    x: "100%",
    y: "50%",
    translateX: "-100%",
    translateY: "-50%",
  },
  {
    title: "Bottom left",
    value: "bottomLeft",
    x: "0%",
    y: "100%",
    translateX: "0%",
    translateY: "-100%",
  },
  {
    title: "Bottom center",
    value: "bottomCenter",
    x: "50%",
    y: "100%",
    translateX: "-50%",
    translateY: "-100%",
  },
  {
    title: "Bottom right",
    value: "bottomRight",
    x: "100%",
    y: "100%",
    translateX: "-100%",
    translateY: "-100%",
  },
] as const;

export type ArtworkPosition = (typeof artworkPositions)[number]["value"];
export interface ArtworkImage {
  asset?: {
    url?: string;
    metadata?: { dimensions?: { width?: number; height?: number } };
  };
}
export interface ArtworkPlacement {
  image?: ArtworkImage;
  position?: ArtworkPosition;
  width?: number;
  offsetX?: number;
  offsetY?: number;
  rotation?: number;
  hidden?: boolean;
}
export interface SectionArtworkLayer {
  _key?: string;
  title?: string;
  layer?: "background" | "foreground";
  mobile?: ArtworkPlacement;
  tablet?: ArtworkPlacement;
  desktop?: ArtworkPlacement;
}
