import { siteMetadata } from "@/lib/seo/metadata";
import { getSiteSettings } from "@/lib/seo/site-settings";
import { businessStructuredData } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/json-ld";
import { PreviewGrid } from "@/components/preview-grid";
import { draftMode } from "next/headers";
import Script from "next/script";
import { VisualEditing } from "next-sanity/visual-editing";
import { SiteFooter } from "@/components/site-footer";
import { OpenTableProvider } from "@/components/opentable-provider";
import { Providers } from "@/components/providers";
import { SiteHeaderShell } from "@/components/site-header-shell";
import { resolveSiteNavigation } from "@/lib/content/navigation";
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
      <body>
        {draft.isEnabled ? <PreviewGrid /> : null}
        <JsonLd data={businessStructuredData(settings)} />
        <Providers>
          <OpenTableProvider>
            <SiteHeaderShell navigationItems={resolveSiteNavigation(settings.navigation)} />
            {children}
            {visualEditingEnabled ? <VisualEditing /> : null}
            <SiteFooter />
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
