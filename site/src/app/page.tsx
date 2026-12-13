import { redirectForPath } from "@/lib/seo/redirects";
import { PortableText } from "@portabletext/react";
import { ContentSeparator } from "@/components/content-separator";
import { CtaActions } from "@/components/cta-actions";
import { portableTextComponents } from "@/components/portable-text";
import { PageSections } from "@/components/page-sections";
import { SanityImageView } from "@/components/sanity-image";
import { SplashLayoutScaffold } from "@/components/splash/SplashLayoutScaffold";
import { BuiText } from "@/components/ui/typography";
import {
  getHomePage,
  getUpcomingEventsForSections,
} from "@/lib/content/loaders";
import { createSanityDataAttribute } from "@/lib/sanity/preview";
import { metadataForPage } from "@/lib/seo/metadata";
import { getSiteSettings } from "@/lib/seo/site-settings";
import { resolveSiteNavigation } from "@/lib/content/navigation";

export async function generateMetadata() {
  const page = await getHomePage();

  return metadataForPage(page, "/");
}

export default async function HomePage() {
  await redirectForPath("/");
  const [page, settings] = await Promise.all([getHomePage(), getSiteSettings()]);
  const introAttr = createSanityDataAttribute({
    id: page._id,
    type: page._type,
    path: ["pageIntro"],
  });
  const heroAttr = createSanityDataAttribute({
    id: page._id,
    type: page._type,
    path: ["hero"],
  });
  const upcomingEvents = await getUpcomingEventsForSections(page.sections);

  return (
    <SplashLayoutScaffold navigationItems={resolveSiteNavigation(settings.navigation)}>
      <main className="home-shell">
        {page.hero?.media && (
          <section className="page-top-hero" data-sanity={heroAttr}>
            <SanityImageView
              image={page.hero.media}
              mobileImage={page.hero.mobileMedia}
              alt={page.hero.title || page.title}
              width={1800}
              height={1200}
              sizes="100vw"
              className="home-hero-image"
            />
            {page.hero.caption && (
              <div className="page-top-hero__caption">
                <BuiText as="span" className="home-hero-name">
                  {page.hero.caption}
                </BuiText>
              </div>
            )}
            {page.hero.enableContent && (
              <div className="page-top-hero__caption">
                <BuiText as="span" className="home-hero-name">
                  {page.hero.title}
                </BuiText>
                {page.hero.body ? (
                  <BuiText as="span" className="home-hero-meta">
                    {page.hero.body}
                  </BuiText>
                ) : null}
                <CtaActions actions={page.hero.callsToAction} />
              </div>
            )}
          </section>
        )}
        {page.pageIntro?.length ? (
          <section className="home-intro">
            <div className="home-intro-copy" data-sanity={introAttr}>
              <div className="home-intro-lede">
                <PortableText
                  components={portableTextComponents}
                  value={page.pageIntro}
                />
              </div>
            </div>
          </section>
        ) : null}
        {page.sections?.length ? (
          <>
            <ContentSeparator />
            <section className="home-section home-section--stacked">
              <PageSections
                sections={page.sections}
                documentId={page._id}
                documentType={page._type}
                upcomingEvents={upcomingEvents}
              />
            </section>
          </>
        ) : null}
      </main>
    </SplashLayoutScaffold>
  );
}
