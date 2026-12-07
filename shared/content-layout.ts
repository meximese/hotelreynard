export const rowLayouts = [
  { title: "One column", value: "full", columns: [1] },
  { title: "50 / 50", value: "50-50", columns: [1, 1] },
  { title: "33 / 66", value: "33-66", columns: [1, 2] },
  { title: "66 / 33", value: "66-33", columns: [2, 1] },
  { title: "25 / 75", value: "25-75", columns: [1, 3] },
  { title: "75 / 25", value: "75-25", columns: [3, 1] },
  { title: "Three columns", value: "thirds", columns: [1, 1, 1] },
  { title: "Four columns", value: "quarters", columns: [1, 1, 1, 1] },
] as const;

export const sectionWidths = [
  { title: "Full bleed", value: "bleed" },
  { title: "Full width", value: "full" },
  { title: "Document", value: "document" },
  { title: "Narrow", value: "narrow" },
] as const;

export type SectionWidth = (typeof sectionWidths)[number]["value"];

export function resolveSectionWidth(value?: string): SectionWidth {
  return (
    sectionWidths.find((option) => option.value === value)?.value || "document"
  );
}

export const spacingOptions = [
  { title: "None", value: "none" },
  { title: "Extra small", value: "xs" },
  { title: "Small", value: "sm" },
  { title: "Medium", value: "md" },
  { title: "Large", value: "lg" },
  { title: "Extra large", value: "xl" },
  { title: "Double extra large", value: "2xl" },
  { title: "Section spacing", value: "section" },
] as const;

export type SpacingToken = (typeof spacingOptions)[number]["value"];
export type RowLayout = (typeof rowLayouts)[number]["value"];
export type SpacingSides = Partial<
  Record<"top" | "right" | "bottom" | "left", SpacingToken>
>;
export interface SectionSpacing {
  base?: SpacingSides;
  tablet?: SpacingSides;
  desktop?: SpacingSides;
}

export const spacingValues: Record<SpacingToken, string> = {
  none: "0",
  xs: "var(--space-xs)",
  sm: "var(--space-sm)",
  md: "var(--space-md)",
  lg: "var(--space-lg)",
  xl: "var(--space-xl)",
  "2xl": "var(--space-2xl)",
  section: "var(--section-space)",
};
