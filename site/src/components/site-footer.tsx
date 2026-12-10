"use client";

import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";
import { LogoSolidMark } from "@/components/svg/logo-solid-mark";
import { BuiText } from "@/components/ui/typography";
import { useIntersectionState } from "@/lib/hooks/use-intersection-state";

export function SiteFooter() {
  const { ref, isIntersecting } = useIntersectionState<HTMLElement>({
    rootMargin: "0px 0px -64px 0px",
  });

  return (
    <footer ref={ref} className="site-footer" data-visible={isIntersecting}>
      <div className="site-footer-panel site-footer-grid">
        <Link href="/" className="site-footer-brand" aria-label="Hotel Reynard home">
          <LogoSolidMark title="" />
        </Link>
        <div>
          <BuiText variant="eyebrow" className="eyebrow">
            Visit
          </BuiText>
          <BuiText>302 Historic Columbia River Highway</BuiText>
          <BuiText>Troutdale, Oregon</BuiText>
        </div>
        <div className="site-footer-newsletter">
          <NewsletterForm />
        </div>
      </div>
    </footer>
  );
}
