import groq from "groq";
import {cache} from "react";
import {getSection, type SiteSection} from "../../../../shared/content-routes";
import {hasSanityConfig} from "@/lib/sanity/client";
import {DEFAULT_SANITY_REVALIDATE, sanityFetch} from "@/lib/sanity/fetch";
import type {Event, GenericPage, HomePageData, PageSection, Room, SectionChild, SectionLandingPageData} from "./types";

const linkProjection = groq`
  {
    label,
    linkType,
    specialAction,
    href,
    openInNewTab,
    "reference": reference->{
      _id,
      _type,
      title,
      slug,
      section
    }
  }
`;

const pageSectionsProjection = groq`
  "sections": sections[]{
    ...,
    _type == "artistFeedBlock" => {
      "artists": (artists[]->{
        _id,
        _type,
        title,
        slug,
        summary,
        hero{media}
      })[defined(slug.current)]
    },
    _type == "roomFeedBlock" => {
      ...,
      "rooms": rooms[]->{
        _id,
        _type,
        title,
        slug,
        shortDescription,
        heroImage,
        gallery,
        highlights,
        isPublicPageEnabled
      }
    },
    _type == "richTextBlock" => {
      ...,
      content
    },
    _type == "faqBlock" => {
      questions[]{
        ...,
        answer[]{
          ...,
          "markDefs": markDefs[]{
            ...,
            _type == "link" => ${linkProjection}
          }
        }
      }
    },
    _type == "imageTextBlock" => {
      ...,
      "callsToAction": callsToAction[]${linkProjection}
    },
    _type == "imageGridBlock" => {
      cards[]{
        ...,
        "callsToAction": callsToAction[]${linkProjection}
      }
    },
    _type == "inquiryBlock" => {
      ...,
      "callsToAction": callsToAction[]${linkProjection}
    },
    _type == "bookingEmbedBlock" => {
      ...,
      bookingButton
    },
    _type == "newsletterSignup" => {
      ...,
      "successRedirect": successRedirect${linkProjection}
    }
  }
`;

const pageHeroProjection = groq`
  hero{
    media,
    mobileMedia,
    caption,
    enableContent,
    title,
    body,
    "callsToAction": callsToAction[]${linkProjection}
  }
`;

const HOME_PAGE_QUERY = groq`*[_type == "homePage"][0]{
  _id,
  _type,
  ${pageHeroProjection},
  title,
  pageIntro,
  seo{noIndex},
  ${pageSectionsProjection}
}`;

const FEATURED_ROOMS_QUERY = groq`*[_type == "room"] | order(sortOrder asc, title asc)[0...8]{
  _id,
  _type,
  title,
  slug,
  shortDescription,
  heroImage,
  gallery,
  highlights,
  isPublicPageEnabled
}`;

function emptyHomePage(): HomePageData {
  return {
    _id: "homePage",
    _type: "homePage",
    hero: undefined,
    title: "",
    pageIntro: [],
    sections: [],
  };
}

export async function getHomePage(): Promise<HomePageData> {
  if (!hasSanityConfig()) {
    return emptyHomePage();
  }

  const data = await sanityFetch<HomePageData | null>({
    query: HOME_PAGE_QUERY,
    tags: ["homePage", "room", "event"],
    revalidate: DEFAULT_SANITY_REVALIDATE,
  });

  return data || emptyHomePage();
}

export async function getFeaturedRooms(): Promise<Room[]> {
  if (!hasSanityConfig()) {
    return [];
  }

  const data = await sanityFetch<Room[]>({
    query: FEATURED_ROOMS_QUERY,
    tags: ["room"],
    revalidate: DEFAULT_SANITY_REVALIDATE,
  });

  return data;
}

export async function getUpcomingEvents(limit = 6): Promise<Event[]> {
  if (!hasSanityConfig()) {
    return [];
  }

  const data = await sanityFetch<Event[]>({
    query: groq`*[_type == "event" && status == "scheduled"] | order(startDateTime asc)[0...$limit]{
      _id,
      _type,
      title,
      slug,
      summary,
      venueType,
      startDateTime,
      heroImage
    }`,
    params: {limit},
    tags: ["event"],
    revalidate: DEFAULT_SANITY_REVALIDATE,
  });

  return data;
}

export async function getUpcomingEventsForSections(sections?: PageSection[]) {
  const limit = Math.max(0, ...(sections || [])
    .filter((section) => section._type === "eventFeedBlock")
    .map((section) => section.limit || 3));
  return limit > 0 ? getUpcomingEvents(limit) : [];
}

const menuSectionsProjection = groq`
  sections[]{
    _key,
    title,
    description,
    items[]{
      _key,
      name,
      description,
      multiplePrices,
      price{amount, label},
      prices[]{amount, label}
    }
  }
`;

export const getGenericPageBySlug = cache(async (slug: string): Promise<GenericPage | null> => {
  if (!hasSanityConfig()) return null;

  return sanityFetch<GenericPage | null>({
    query: groq`*[_type == "page" && coalesce(section, "root") == "root" && slug.current == $slug][0]{
      _id,
      _type,
      section,
      ${pageHeroProjection},
      title,
      pageIntro,
      slug,
      seo{noIndex},
      ${pageSectionsProjection}
    }`,
    params: {slug},
    tags: ["page", `page:${slug}`],
    revalidate: DEFAULT_SANITY_REVALIDATE,
  });
});

export const getSectionLandingPage = cache(async (section: SiteSection): Promise<SectionLandingPageData> => {
  const definition = getSection(section);
  const emptyPage: SectionLandingPageData = {
    _id: definition.landingType,
    _type: definition.landingType,
    title: definition.title,
    pageIntro: [],
    sections: [],
  };
  if (!hasSanityConfig()) return emptyPage;

  const data = await sanityFetch<SectionLandingPageData | null>({
    query: groq`*[_type == $type && _id == $id][0]{
      _id,
      _type,
      ${pageHeroProjection},
      title,
      pageIntro,
      seo{noIndex},
      ${pageSectionsProjection},
      menus[]->{
        _id,
        _type,
        title,
        slug,
        intro,
        ${menuSectionsProjection}
      }[defined(slug.current)]
    }`,
    params: {type: definition.landingType, id: definition.landingType},
    tags: [definition.landingType, definition.detailType, "page", "artist"],
    revalidate: DEFAULT_SANITY_REVALIDATE,
  });
  return data || emptyPage;
});

export const getSectionChild = cache(async (section: SiteSection, slug: string): Promise<SectionChild | null> => {
  if (!hasSanityConfig()) return null;

  const definition = getSection(section);
  const matches = await sanityFetch<SectionChild[]>({
    query: groq`*[
      slug.current == $slug && (
        _type == $detailType || (_type == "page" && section == $section)
      )
    ][0...2]{
      _id,
      _type,
      title,
      slug,
      section,
      seo{noIndex},
      _type in ["page", "artist", "offer"] => {
        ${pageHeroProjection},
        pageIntro,
        summary,
        ${pageSectionsProjection}
      },
      _type in ["room", "event"] => {
        "body": body.content[]{
          ...,
          "markDefs": markDefs[]{
            ...,
            _type == "link" => ${linkProjection}
          }
        },
        heroImage
      },
      _type == "room" => {
        shortDescription,
        gallery,
        highlights,
        isPublicPageEnabled
      },
      _type == "event" => {
        summary,
        venueType,
        startDateTime,
        "callsToAction": callsToAction[]${linkProjection}
      },
      _type == "menu" => {
        intro,
        ${menuSectionsProjection}
      }
    }`,
    params: {section, slug, detailType: definition.detailType},
    tags: [definition.detailType, "page", "artist", `${section}:${slug}`],
    revalidate: DEFAULT_SANITY_REVALIDATE,
  });

  // A URL must identify one document, even if invalid content bypassed Studio validation.
  return matches.length === 1 ? matches[0] : null;
});
