"use client";

import { FullHeightSplash } from "@/components/splash/FullHeightSplash";
import type { NavigationItem } from "@/lib/content/navigation";

export function SplashLayoutScaffold({
  children,
  navigationItems,
}: {
  children: React.ReactNode;
  navigationItems: NavigationItem[];
}) {
  return (
    <>
      <FullHeightSplash layout="row" navigationItems={navigationItems} />
      <div className="site-content-shell">
        <div className="site-content-inner">
          {children}
        </div>
      </div>
    </>
  );
}
