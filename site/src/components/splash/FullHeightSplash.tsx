"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { BookNowButton } from "@/components/book-now-button";
import { NavigationMenu } from "@/components/navigation-menu";
import { NewsletterDialog } from "@/components/newsletter-dialog";
import { LogoSolidMark } from "@/components/svg/logo-solid-mark";
import { BuiHeadline, BuiText } from "@/components/ui/typography";
import type { NavigationItem } from "@/lib/content/navigation";
import { InstagramLink } from "../instagram-link";
import { OpenTableButton } from "../opentable-button";
import { FloatingSplashHeader } from "./FloatingSplashHeader";
import { CrestHatched } from "../svg/crest-hatched";

function clamp(value: number, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max);
}

export function FullHeightSplash({
  layout = "corners",
  navigationItems,
}: {
  layout?: "corners" | "row";
  navigationItems: NavigationItem[];
}) {
  const splashRef = useRef<HTMLElement | null>(null);
  const [isHeaderVisible, setIsHeaderVisible] = useState(false);
  const isRowLayout = layout === "row";
  const newsletterDialog = useMemo(() => Dialog.createHandle(), []);

  const updateSplashState = () => {
    const splash = splashRef.current;

    if (!splash) {
      return;
    }

    const rect = splash.getBoundingClientRect();
    const scrolledPast = Math.max(-rect.top, 0);
    const fadeDistance = Math.max(rect.height * 0.62, 1);
    const colorProgress = clamp(scrolledPast / Math.max(window.innerHeight, 1));
    const contentProgress = clamp(scrolledPast / fadeDistance);

    splash.style.setProperty("--splash-cool-opacity", `${colorProgress}`);
    splash.style.setProperty(
      "--splash-content-opacity",
      `${1 - contentProgress}`,
    );
  };

  useLenis((lenis) => {
    void lenis;
    updateSplashState();
  });

  useEffect(() => {
    updateSplashState();

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeaderVisible(
          !entry.isIntersecting && entry.boundingClientRect.top < 0,
        );
      },
      { rootMargin: "-20px 0px 0px 0px" },
    );
    if (splashRef.current) observer.observe(splashRef.current);

    function handleScroll() {
      updateSplashState();
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <>
      <section
        ref={splashRef}
        className={`splash-backdrop splash-backdrop--${layout}`}
      >
        {navigationItems.length ? (
          <div className="splash-navigation" inert={isHeaderVisible}>
            <NavigationMenu items={navigationItems} />
          </div>
        ) : null}
        {!isRowLayout ? (
          <>
            <div className="splash-backdrop__corner splash-backdrop__corner--top-left">
              <OpenTableButton label="Book a Table" />
            </div>
            <div className="splash-backdrop__corner splash-backdrop__corner--top-right">
              <BookNowButton />
            </div>
          </>
        ) : null}
        <div className="splash-backdrop__center">
          <h1 className="splash-backdrop__composite">
            <CrestHatched
              className="splash-backdrop__crest"
              color="var(--color-accent)"
              aria-label="In Flumine Columbia"
            />
            <LogoSolidMark
              className="splash-backdrop__logo"
              color="var(--color-accent)"
              aria-label="Hotel Reynard"
            />
          </h1>
          {isRowLayout ? (
            <>
              <BuiHeadline as="h2" className="splash-backdrop__headline">
                Rooms &amp; Neighborhood Restaurant
              </BuiHeadline>
              <div className="splash-backdrop__detail-row">
                <BookNowButton label="Book a Room" />
                <OpenTableButton label="Book a Table" />
              </div>
              <div className="splash-backdrop__detail-row">
                <Dialog.Trigger
                  handle={newsletterDialog}
                  className="ui-action ui-action--button ui-action--hover-full"
                >
                  <BuiText as="span">Keep in Touch</BuiText>
                </Dialog.Trigger>
                <InstagramLink icon={true} />
              </div>
            </>
          ) : null}
        </div>
        {!isRowLayout ? (
          <>
            <div className="splash-backdrop__corner splash-backdrop__corner--bottom-left">
              <BuiText as="span">Hotel and Tavern</BuiText>
            </div>
            <div className="splash-backdrop__corner splash-backdrop__corner--bottom-right">
              <Dialog.Trigger
                handle={newsletterDialog}
                className="ui-action ui-action--button ui-action--hover-full"
              >
                <BuiText as="span">Keep in Touch</BuiText>
              </Dialog.Trigger>
            </div>
          </>
        ) : null}
      </section>
      <FloatingSplashHeader
        isVisible={isHeaderVisible}
        isCompact
        startAfter={splashRef}
        navigationItems={navigationItems}
      />
      <Dialog.Root handle={newsletterDialog}>
        <NewsletterDialog />
      </Dialog.Root>
    </>
  );
}
