"use client";

import { FullHeightSplash } from "@/components/splash/FullHeightSplash";
import type { NavigationMenuData } from "@/lib/content/navigation";

export function SplashLayoutScaffold({
  children,
  menu,
}: {
  children: React.ReactNode;
  menu: NavigationMenuData;
}) {
  return (
    <>
      <FullHeightSplash layout="row" menu={menu} />
      <div className="site-content-shell">
        <div className="site-content-inner">
          {children}
        </div>
      </div>
    </>
  );
}
