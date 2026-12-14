import type {PortableTextBlock} from "@portabletext/types";
import {PortableText} from "@portabletext/react";
import {ContentSeparator} from "@/components/content-separator";
import {CtaActions} from "@/components/cta-actions";
import {portableTextComponents} from "@/components/portable-text";
import {SanityImageView} from "@/components/sanity-image";
import {BuiHeadline, BuiText} from "@/components/ui/typography";
import type {PageHero, SanityImage} from "@/lib/content/types";
import {createSanityDataAttribute} from "@/lib/sanity/preview";

export function PageShell({
  hero,
  heroImage,
  summary,
  eyebrow,
  title,
  pageIntro,
  documentId,
  documentType,
  children,
}: {
  hero?: PageHero;
  heroImage?: SanityImage;
  summary?: string;
  eyebrow: string;
  title: string;
  pageIntro?: PortableTextBlock[];
  documentId?: string;
  documentType?: string;
  children?: React.ReactNode;
}) {
  const image = heroImage ?? hero?.media;
  const titleAttr =
    documentId && documentType
      ? createSanityDataAttribute({
          id: documentId,
          type: documentType,
          path: ["title"],
        })
      : undefined;
  const introAttr =
    documentId && documentType
      ? createSanityDataAttribute({
          id: documentId,
          type: documentType,
          path: [summary ? "summary" : "pageIntro"],
        })
      : undefined;
  const heroAttr =
    documentId && documentType
      ? createSanityDataAttribute({
          id: documentId,
          type: documentType,
          path: [heroImage ? "heroImage" : "hero"],
        })
      : undefined;

  return (
    <main className="page-shell">
      {image || hero?.title || hero?.body ? (
        <section className="page-top-hero" data-sanity={heroAttr}>
          {image ? (
            <SanityImageView
              image={image}
              mobileImage={hero?.mobileMedia}
              alt={heroImage?.alt || hero?.title || title}
              width={1800}
              height={1200}
              sizes="100vw"
              className="home-hero-image"
            />
          ) : null}
          {hero?.title || hero?.body ? (
            <div className="page-top-hero__caption">
              <BuiText as="span" className="home-hero-name">
                {hero.title}
              </BuiText>
              {hero.body ? (
                <BuiText as="span" className="home-hero-meta">
                  {hero.body}
                </BuiText>
              ) : null}
              <CtaActions actions={hero.callsToAction} />
            </div>
          ) : null}
        </section>
      ) : null}
      <section className="hero">
        <BuiText variant="eyebrow">{eyebrow}</BuiText>
        <BuiHeadline as="h1" data-sanity={titleAttr}>
          {title}
        </BuiHeadline>
        {summary ? (
          <p className="lede" data-sanity={introAttr}>{summary}</p>
        ) : pageIntro?.length ? (
          <div className="lede" data-sanity={introAttr}>
            <PortableText components={portableTextComponents} value={pageIntro} />
          </div>
        ) : null}
      </section>
      <ContentSeparator />
      {children}
    </main>
  );
}
