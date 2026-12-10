import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";
import { LogoSolidMark } from "@/components/svg/logo-solid-mark";
import { BuiText } from "@/components/ui/typography";

export function SiteFooter() {
  return (
    <footer className="site-footer">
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
