"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { FloatingSplashHeader } from "@/components/splash/FloatingSplashHeader";
import type { NavigationItem } from "@/lib/content/navigation";

export function SiteHeaderShell({ navigationItems }: { navigationItems: NavigationItem[] }) {
  const segment = useSelectedLayoutSegment();

  // The homepage splash owns its scroll-triggered header.
  return segment === null ? null : (
    <FloatingSplashHeader isVisible isCompact navigationItems={navigationItems} />
  );
}
