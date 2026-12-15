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

export const flowColumnCounts = [2, 3, 4] as const;
export type FlowColumnCount = (typeof flowColumnCounts)[number];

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

export const sectionSpacingOptions = [
  { title: "None", value: "none", gutters: 0 },
  { title: "Gutter", value: "gutter", gutters: 1 },
  { title: "Double gutter", value: "gutter2", gutters: 2 },
  { title: "Section", value: "gutter4", gutters: 4 },
] as const;

export const gridSpacingOptions = [
  { value: "grid0", steps: 0 },
  { value: "grid025", steps: 0.25 },
  { value: "grid05", steps: 0.5 },
  { value: "grid075", steps: 0.75 },
  { value: "grid1", steps: 1 },
  { value: "grid125", steps: 1.25 },
  { value: "grid15", steps: 1.5 },
  { value: "grid175", steps: 1.75 },
  { value: "grid2", steps: 2 },
] as const;

export type SectionSpacingToken =
  | SpacingToken
  | (typeof sectionSpacingOptions)[number]["value"]
  | (typeof gridSpacingOptions)[number]["value"]
  // Preserve already-saved values from the previous slider range.
  | "grid25"
  | "grid3"
  | "grid35"
  | "grid4";
export type RowLayout = (typeof rowLayouts)[number]["value"];
export type SpacingSides = Partial<
  Record<"top" | "right" | "bottom" | "left", SectionSpacingToken>
>;
export interface SectionSpacing {
  base?: SpacingSides;
  tablet?: SpacingSides;
  desktop?: SpacingSides;
}

export const spacingValues: Record<SectionSpacingToken, string> = {
  none: "0",
  xs: "var(--space-xs)",
  sm: "var(--space-sm)",
  md: "var(--space-md)",
  lg: "var(--space-lg)",
  xl: "var(--space-xl)",
  "2xl": "var(--space-2xl)",
  section: "var(--section-space)",
  gutter: "var(--gutter)",
  gutter2: "calc(var(--gutter) * 2)",
  gutter4: "calc(var(--gutter) * 4)",
  grid0: "var(--section-spacing-step-0)",
  grid025: "var(--section-spacing-step-1)",
  grid05: "var(--section-spacing-step-2)",
  grid075: "var(--section-spacing-step-3)",
  grid1: "var(--section-spacing-step-4)",
  grid125: "var(--section-spacing-step-5)",
  grid15: "var(--section-spacing-step-6)",
  grid175: "var(--section-spacing-step-7)",
  grid2: "var(--section-spacing-step-8)",
  grid25: "calc(var(--grid-guide-step) * 2.5)",
  grid3: "calc(var(--grid-guide-step) * 3)",
  grid35: "calc(var(--grid-guide-step) * 3.5)",
  grid4: "calc(var(--grid-guide-step) * 4)",
};
