import { FlowColumnsSection } from "@/components/sections/flow-columns-section";
import { LayoutRowSection } from "@/components/sections/layout-row-section";
import type { ReactNode } from "react";
import { PrivateEventsInquiry } from "@/components/private-events-inquiry";
import { SectionBody } from "@/components/section-body";
import { BookingEmbedBlockSection } from "@/components/sections/booking-embed-block-section";
import { EventFeedSection } from "@/components/sections/event-feed-section";
import { FaqBlockSection } from "@/components/sections/faq-block-section";
import { GalleryBlockSection } from "@/components/sections/gallery-block-section";
import { ImageBlockSection } from "@/components/sections/image-block-section";
import { ImageTextBlockSection } from "@/components/sections/image-text-block-section";
import { ImageGridBlockSection } from "@/components/sections/image-grid-block-section";
import { NewsletterSignupSection } from "@/components/sections/newsletter-signup-section";
import { OpenTableEmbedBlockSection } from "@/components/sections/open-table-embed-block-section";
import { QuoteBlockSection } from "@/components/sections/quote-block-section";
import { RichTextBlockSection } from "@/components/sections/rich-text-block-section";
import { RoomFeedSection } from "@/components/sections/room-feed-section";
import { OfferFeedSection } from "@/components/sections/offer-feed-section";
import { MenuSectionBlock } from "@/components/sections/menu-section-block";
import { MenuFeedSection } from "@/components/sections/menu-feed-section";
import { ArtistFeedSection } from "@/components/sections/artist-feed-section";
import type { Event, PageSection } from "@/lib/content/types";

export function getSectionTextAlignClass(textAlign?: PageSection["textAlign"]) {
  return `text-align-${textAlign || "center"}`;
}

export function sectionHasHeader(section: PageSection) {
  if (section._type === "menuSection") return false;
  if (!section.eyebrow && !section.title) {
    return false;
  }

  if (section._type === "galleryBlock") {
    return !!section.showGalleryHeader;
  }

  return !!(section.eyebrow || section.title);
}

export interface LayoutSectionProps {
  section: PageSection;
  upcomingEvents?: Event[];
  documentId?: string;
  documentType?: string;
  sectionPath?: string;
}

export function SectionSwitcher({
  section,
  upcomingEvents = [],
  header,
  documentId,
  documentType,
  sectionPath,
}: LayoutSectionProps & { header?: ReactNode }) {
  const textAlignClass = getSectionTextAlignClass(section.textAlign);

  if (section._type === "layoutRow" || section._type === "flowColumns") {
    const Layout = section._type === "layoutRow" ? LayoutRowSection : FlowColumnsSection;
    return (
      <Layout
        section={section}
        upcomingEvents={upcomingEvents}
        documentId={documentId}
        documentType={documentType}
        sectionPath={sectionPath}
      />
    );
  }

  if (section._type === "galleryBlock") {
    return <GalleryBlockSection section={section} />;
  }

  if (section._type === "imageBlock") {
    return (
      <SectionBody
        alignClassName={textAlignClass}
        className="section__content--wide"
      >
        <ImageBlockSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "imageTextBlock") {
    return (
      <SectionBody className="section__content--wide">
        <ImageTextBlockSection
          section={section}
          textAlignClass={textAlignClass}
          header={header}
        />
      </SectionBody>
    );
  }

  if (section._type === "imageGridBlock") {
    return (
      <SectionBody className="section__content--wide">
        <ImageGridBlockSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "roomFeedBlock" && section.rooms?.length) {
    return (
      <SectionBody alignClassName={textAlignClass} stack>
        <RoomFeedSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "offerFeedBlock" && section.offers?.length) {
    return (
      <SectionBody alignClassName={textAlignClass} stack>
        <OfferFeedSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "artistFeedBlock" && section.artists?.length) {
    return (
      <SectionBody alignClassName={textAlignClass} stack>
        <ArtistFeedSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "menuSection") {
    return <MenuSectionBlock section={section} />;
  }

  if (section._type === "menuFeedBlock" && section.menus?.length) {
    return (
      <SectionBody alignClassName={textAlignClass} stack>
        <MenuFeedSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "eventFeedBlock" && upcomingEvents.length) {
    return (
      <SectionBody alignClassName={textAlignClass} stack>
        <EventFeedSection section={section} upcomingEvents={upcomingEvents} />
      </SectionBody>
    );
  }

  if (section._type === "richTextBlock") {
    return (
      <SectionBody alignClassName={textAlignClass}>
        <RichTextBlockSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "faqBlock") {
    return (
      <SectionBody alignClassName={textAlignClass}>
        <FaqBlockSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "quoteBlock" && section.quote) {
    return (
      <SectionBody alignClassName={textAlignClass}>
        <QuoteBlockSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "inquiryBlock") {
    return (
      <PrivateEventsInquiry
        body={section.body}
        callsToAction={section.callsToAction}
        alignClassName={textAlignClass}
      />
    );
  }

  if (section._type === "bookingEmbedBlock") {
    return (
      <SectionBody alignClassName={textAlignClass}>
        <BookingEmbedBlockSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "openTableEmbedBlock") {
    return (
      <SectionBody alignClassName={textAlignClass}>
        <OpenTableEmbedBlockSection section={section} />
      </SectionBody>
    );
  }

  if (section._type === "newsletterSignup") {
    return (
      <SectionBody alignClassName={textAlignClass}>
        <NewsletterSignupSection section={section} />
      </SectionBody>
    );
  }

  return null;
}
