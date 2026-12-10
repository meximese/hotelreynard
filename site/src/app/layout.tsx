import { siteMetadata } from "@/lib/seo/metadata";
import { getSiteSettings } from "@/lib/seo/site-settings";
import { businessStructuredData } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/json-ld";
import { PreviewGrid } from "@/components/preview-grid";
import { draftMode } from "next/headers";
import Script from "next/script";
import { VisualEditing } from "next-sanity/visual-editing";
import { NewsletterForm } from "@/components/newsletter-form";
import { OpenTableProvider } from "@/components/opentable-provider";
import { Providers } from "@/components/providers";
import { SiteHeaderShell } from "@/components/site-header-shell";
import { BuiText } from "@/components/ui/typography";
import { getVisualEditingEnabled } from "@/lib/sanity/preview";
import "lenis/dist/lenis.css";
import "./globals-system.css";

export const generateMetadata = siteMetadata;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const draft = await draftMode();
  const visualEditingEnabled = getVisualEditingEnabled() && draft.isEnabled;

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Ga+Maamli&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="striped">
        {draft.isEnabled ? <PreviewGrid /> : null}
        <JsonLd data={businessStructuredData(settings)} />
        <Providers>
          <OpenTableProvider>
            <SiteHeaderShell />
            {children}
            {visualEditingEnabled ? <VisualEditing /> : null}
            <footer className="site-footer">
              <div className="site-footer-grid">
                <div>
                  <BuiText variant="eyebrow" className="eyebrow">
                    Visit
                  </BuiText>
                  <BuiText as="p">302 Historic Columbia River Highway</BuiText>
                  <BuiText as="p">Troutdale, Oregon</BuiText>
                </div>
                <div className="site-footer-newsletter">
                  <NewsletterForm />
                </div>
              </div>
            </footer>
          </OpenTableProvider>
        </Providers>
        <Script
          src="https://app.mews.com/distributor/distributor.min.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
