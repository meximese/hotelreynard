import type { PageSection } from "./types";
import type { CSSProperties } from "react";
import { stegaClean } from "next-sanity";
import {
  spacingValues,
  type SectionSpacing,
} from "../../../../shared/content-layout";

export function sectionSpacingStyle(spacing?: SectionSpacing): CSSProperties {
  const result: Record<string, string> = {};
  const clean = stegaClean(spacing);
  for (const breakpoint of ["base", "tablet", "desktop"] as const) {
    for (const side of ["top", "right", "bottom", "left"] as const) {
      const token = clean?.[breakpoint]?.[side];
      if (token && Object.hasOwn(spacingValues, token))
        result[`--section-${side}-${breakpoint}`] = spacingValues[token];
    }
  }
  return result as CSSProperties;
}

export function columnGap(gap: PageSection["gap"]) {
  const value = stegaClean(gap);
  return value && Object.hasOwn(spacingValues, value)
    ? spacingValues[value]
    : "var(--space-lg)";
}

export function visibleSections(sections?: PageSection[]): PageSection[] {
  return (sections || [])
    .filter((section) => section._type && !section.hidden)
    .flatMap((section) => {
      if (section._type === "flowColumns") {
        return [section, ...visibleSections(section.blocks)];
      }
      if (section._type === "layoutRow") {
        const children = section.columns?.flatMap((column) => visibleSections(column.content));
        return [section, ...(children || [])];
      }
      return [section];
    });
}
