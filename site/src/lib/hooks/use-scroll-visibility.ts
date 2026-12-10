"use client";

import { useEffect, useState, type RefObject } from "react";

/** Hide after a pixel offset from the start or a percentage of document height. */
export function useScrollVisibility({
  startAfter,
  hideAfter = 120,
  threshold = 16,
}: {
  startAfter?: RefObject<HTMLElement | null>;
  hideAfter?: number | `${number}%`;
  threshold?: number;
} = {}) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    function getScrollPosition() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(window.scrollY, max));
    }

    let previousY = getScrollPosition();
    let direction = 0;
    let distance = 0;
    let revealUntil = 0;

    function onScroll() {
      const y = getScrollPosition();
      const delta = y - previousY;
      const startY = startAfter?.current
        ? startAfter.current.getBoundingClientRect().bottom + window.scrollY
        : 0;
      const hideY = typeof hideAfter === "number"
        ? startY + hideAfter
        : document.documentElement.scrollHeight * Number.parseFloat(hideAfter) / 100;

      // Let the first reveal finish, even when a fast scroll skips past the intro.
      if (startAfter?.current && previousY <= startY && y > startY) {
        revealUntil = performance.now() + 1000;
      }
      previousY = y;

      if (y <= hideY || performance.now() < revealUntil) {
        setIsVisible(true);
        direction = 0;
        distance = 0;
        return;
      }

      if (delta === 0) return;

      const nextDirection = Math.sign(delta);
      distance = nextDirection === direction
        ? distance + Math.abs(delta)
        : Math.abs(delta);
      direction = nextDirection;

      if (distance >= threshold) {
        setIsVisible(direction < 0);
        distance = 0;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [startAfter, hideAfter, threshold]);

  return isVisible;
}
