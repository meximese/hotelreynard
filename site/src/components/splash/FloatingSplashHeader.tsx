"use client";

import Link from "next/link";
import { useState, type RefObject } from "react";
import { Toolbar } from "@base-ui/react/toolbar";
import { BookNowButton } from "@/components/book-now-button";
import { NavigationMenu } from "@/components/navigation-menu";
import { OpenTableButton } from "@/components/opentable-button";
import { LogoSolidMark } from "@/components/svg/logo-solid-mark";
import type { NavigationItem } from "@/lib/content/navigation";
import { useScrollVisibility } from "@/lib/hooks/use-scroll-visibility";

export function FloatingSplashHeader({
  isVisible,
  isCompact,
  startAfter,
  navigationItems,
}: {
  isVisible: boolean;
  isCompact?: boolean;
  startAfter?: RefObject<HTMLElement | null>;
  navigationItems: NavigationItem[];
}) {
  const isVisibleOnScroll = useScrollVisibility({ startAfter, hideAfter: "33%" });
  const [hasFocus, setHasFocus] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const showHeader = isMenuOpen || (isVisible && (isVisibleOnScroll || hasFocus));

  return (
    <div
      className={`site-header-shell${showHeader ? " site-header-shell--visible" : ""}`}
      inert={!showHeader}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
      }}
    >
      <header
        className={`site-header${isCompact ? " site-header--compact" : ""}`}
      >
        <Toolbar.Root
          className={`site-toolbar${navigationItems.length ? " site-toolbar--with-menu" : ""}`}
          aria-label="Primary"
        >
          <Toolbar.Group className="toolbar-group toolbar-group--start">
            <NavigationMenu items={navigationItems} inToolbar onOpenChange={setIsMenuOpen} />
            <BookNowButton label="Book a Room" />
          </Toolbar.Group>
          <Toolbar.Group className="toolbar-nav" aria-label="Brand">
            <Toolbar.Link render={<Link href="/" />} className="toolbar-brand">
              <LogoSolidMark
                className="toolbar-brand-logo"
                color="var(--color-accent)"
              />
              <span className="sr-only">Hotel Reynard</span>
            </Toolbar.Link>
          </Toolbar.Group>
          <Toolbar.Group className="toolbar-group" aria-label="Booking">
            <OpenTableButton label="Book a Table" />
          </Toolbar.Group>
        </Toolbar.Root>
      </header>
    </div>
  );
}
