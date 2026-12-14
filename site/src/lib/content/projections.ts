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

const sectionContentProjection = groq`    ...,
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
      content[]${portableTextBlockProjection}
    },
    _type == "faqBlock" => {
      questions[]{
        ...,
        answer[]${portableTextBlockProjection}
      }
    },
    _type == "imageTextBlock" => {
      ...,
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

export const pageSectionsProjection = groq`
  "sections": sections[]{${sectionSourceProjection}}[]{
    ${sectionContentProjection},
    _type == "layoutRow" => {
      columns[]{
        _key,
        _type,
        verticalAlign,
        "content": content[]{${sectionSourceProjection}}[]{${sectionContentProjection}}
      }
    }
  }
`;

export const pageHeroProjection = groq`
  hero{
    media,
    mobileMedia,
    caption,
    enableContent,
    title,
    "body": coalesce(string(body), pt::text(body)),
    "callsToAction": callsToAction[]${linkProjection}
  }
`;
