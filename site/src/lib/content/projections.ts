import groq from "groq";

export const linkProjection = groq`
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

export const navigationProjection = groq`navigation{
  links[]{
    _key,
    hidden,
    ...${linkProjection},
    "isRoomPageDisabled": reference->_type == "room" && reference->isPublicPageEnabled == false
  }
}`;

export const portableTextBlockProjection = groq`{
  ...,
  markDefs[]{...,
    _type == "link" => ${linkProjection}
  }
}`;

const sectionSourceProjection = groq`
    ...select(_type == "reference" => @->.sections[0], @),
    "_key": _key,
    "_sourceId": select(_type == "reference" => @->._id),
    "_sourceKey": select(_type == "reference" => @->.sections[0]._key)
`;

const artworkPlacementProjection = groq`
  ...,
  image{asset->{url, metadata{dimensions{width, height}}}}
`;

const listingCardFields = groq`_id, _type, title, slug, summary, heroImage`;

export const roomCardFields = groq`
  ${listingCardFields}, status, highlights, isPublicPageEnabled
`;

// Keep image crop and hotspot on the same object as the optional video URL.
const mediaProjection = groq`{
  ...,
  ...image,
  "videoUrl": video.asset->url
}`;

const sectionContentProjection = groq`    ...,
    _type in ["imageBlock", "imageTextBlock"] => {
      media${mediaProjection}
    },
    _type == "galleryBlock" => {
      images[]${mediaProjection}
    },
    _type == "artistFeedBlock" => {
      "artists": (artists[]->{${listingCardFields}})[
        _type == "artist" && defined(slug.current) && slug.current != ""
      ]
    },
    _type == "menuFeedBlock" => {
      "menus": (menus[]->{${listingCardFields}})[
        _type == "menu" && defined(slug.current) && slug.current != ""
      ]
    },
    _type == "offerFeedBlock" => {
      "offers": (offers[]->{${listingCardFields}})[
        _type == "offer" && defined(slug.current) && slug.current != ""
      ]
    },
    _type == "roomFeedBlock" => {
      "rooms": (rooms[]->{${roomCardFields}})[
        _type == "room" && status != "hidden" &&
        (isPublicPageEnabled == false || (defined(slug.current) && slug.current != ""))
      ]
    },
    _type == "richTextBlock" => {
      content[]${portableTextBlockProjection}
    },
    _type == "faqBlock" => {
      questions[]{
        ...,
        answer[]${portableTextBlockProjection}
      }
    },
    _type == "imageTextBlock" => {
      "callsToAction": callsToAction[]${linkProjection}
    },
    _type == "imageGridBlock" => {
      cards[]{
        ...,
        "body": coalesce(string(body), pt::text(body)),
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
    },
    // sectionBody is plain text; older documents may still contain Portable Text.
    "body": coalesce(string(body), pt::text(body)),
    artwork[]{
      _key,
      _type,
      layer,
      mobile{${artworkPlacementProjection}},
      tablet{${artworkPlacementProjection}},
      desktop{${artworkPlacementProjection}}
    }
`;

const columnBlocksProjection = groq`[]{${sectionSourceProjection}}[]{${sectionContentProjection}}`;

export const pageSectionsProjection = groq`
  "sections": sections[]{${sectionSourceProjection}}[]{
    ${sectionContentProjection},
    _type == "flowColumns" => {
      "blocks": blocks${columnBlocksProjection}
    },
    _type == "layoutRow" => {
      columns[]{
        _key,
        _type,
        verticalAlign,
        "content": content${columnBlocksProjection}
      }
    }
  }
`;

export const pageHeroProjection = groq`
  hero{
    media${mediaProjection},
    mobileMedia,
    enableContent,
    title,
    "body": coalesce(string(body), pt::text(body)),
    "callsToAction": callsToAction[]${linkProjection}
  }
`;

export const eventCardProjection = groq`
  heroImage,
  eventType,
  status,
  startDateTime,
  endDateTime
`;

export const upcomingEventsQuery = groq`*[
  _type == "event" &&
  defined(slug.current) && slug.current != "" &&
  status != "cancelled" &&
  defined(dateTime(startDateTime)) &&
  (dateTime(startDateTime) >= dateTime(now()) || dateTime(endDateTime) > dateTime(now()))
] | order(dateTime(startDateTime) asc, _id asc)[0...$limit]{
  _id,
  _type,
  title,
  slug,
  ${eventCardProjection}
}`;
