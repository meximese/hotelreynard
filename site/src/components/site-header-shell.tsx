"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { FloatingSplashHeader } from "@/components/splash/FloatingSplashHeader";
import type { NavigationMenuData } from "@/lib/content/navigation";

export function SiteHeaderShell({ menu }: { menu: NavigationMenuData }) {
  const segment = useSelectedLayoutSegment();

  // The homepage splash owns its scroll-triggered header.
  return segment === null ? null : (
    <FloatingSplashHeader isVisible isCompact menu={menu} />
  );
}
