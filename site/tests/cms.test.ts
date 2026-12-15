import assert from "node:assert/strict";
import { test } from "node:test";
import { PortableText } from "@portabletext/react";
import { evaluate, parse } from "groq-js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { portableTextComponents } from "../src/components/portable-text";
import { EventCard } from "../src/components/event-card";
import { PageTemplate } from "../src/components/page-templates/page-template";
import { RoomCard } from "../src/components/room-card";
import type { Event, Menu, Room } from "../src/lib/content/types";
import { ImageTextBlockSection } from "../src/components/sections/image-text-block-section";
import { CrestHatched } from "../src/components/svg/crest-hatched";
import { PageSections } from "../src/components/page-sections";
import { PreviewGrid } from "../src/components/preview-grid";
import { SectionArtwork } from "../src/components/section-artwork";
import { getImageDimensions } from "../src/components/sanity-image";
import {
  artworkImageUrl,
  artworkPlacementStyle,
  resolveArtworkPlacements,
} from "../src/lib/content/section-artwork";
import { resolveSectionWidth } from "../../shared/content-layout";
import { documentPath, selectedHomePageFilter } from "../../shared/content-routes";
import { galleryModeForImageField } from "../../studio/src/schemaTypes/objects/shared/galleryImageFields";
import { resolveNavigationMenu, resolveSiteNavigation } from "../src/lib/content/navigation";
import {
  eventCardProjection,
  upcomingEventsQuery,
  navigationProjection,
  pageSectionsProjection,
  pageHeroProjection,
  portableTextBlockProjection,
} from "../src/lib/content/projections";
import {
  sectionSpacingStyle,
  visibleSections,
} from "../src/lib/content/section-layout";
import { buildSitemap } from "../src/lib/seo/sitemap";
import {
  resolveCmsRedirect,
  validRedirectDestination,
} from "../../shared/redirects";
import { metadataForSeo } from "../src/lib/seo/metadata";
import {
  businessStructuredData,
  eventStructuredData,
  serializeJsonLd,
} from "../src/lib/seo/structured-data";

test("only the chosen home page supplies the root route and its sitemap entry", async () => {
  const original = { _id: "homePage", _type: "homePage", seo: { noIndex: true } };
  const winter = {
    _id: "winter",
    _type: "homePage",
    _updatedAt: "2026-12-01T00:00:00Z",
  };
  const choice = {
    _id: "homeSettings",
    _type: "homeSettings",
    homePage: { _type: "reference", _ref: winter._id },
  };
  const query = parse(`*[${selectedHomePageFilter}]`);
  const matches = async (dataset: unknown[]) => (await evaluate(query, { dataset })).get();

  // Publishing a new option alone never switches the site.
  assert.deepEqual(await matches([winter, original]), [original]);
  assert.deepEqual(await matches([winter, { ...choice, _id: "drafts.homeSettings" }, original]), [original]);
  assert.deepEqual(await matches([winter]), []);
  assert.deepEqual(await matches([original, choice]), [original]);
  assert.deepEqual(await matches([original, choice, { ...winter, _type: "page" }]), [original]);

  const selected = await matches([original, choice, winter]);
  assert.deepEqual(selected, [winter]);
  assert.deepEqual(buildSitemap(selected, "https://hotel.example"), [
    { url: "https://hotel.example/", lastModified: winter._updatedAt },
  ]);
  assert.equal(documentPath(original), "/");
  assert.equal(documentPath(winter), "/");
});

test("site navigation shows only configured links, skips hidden links, and preserves order", async () => {
  const query = parse(`*[_id == "siteSettings"][0]{${navigationProjection}}`);
  const settings = { _id: "siteSettings" };
  const readNavigation = async (dataset: unknown[]) =>
    (await (await evaluate(query, { dataset })).get()).navigation;

  assert.deepEqual(resolveSiteNavigation(await readNavigation([settings])), []);
  const hiddenLink = {
    _key: "hidden",
    label: "Artists",
    linkType: "relative",
    href: "/artists",
    hidden: true,
  };
  for (const navigation of [{}, { links: [] }, { links: [hiddenLink] }]) {
    assert.deepEqual(resolveSiteNavigation(await readNavigation([{ ...settings, navigation }])), []);
  }

  const dataset = [
    { ...settings, navigation: { links: [
      { _key: "path", label: " Events ", linkType: "relative", href: "/events#upcoming" },
      hiddenLink,
      {
        _key: "page",
        label: "Dinner",
        linkType: "internal",
        reference: { _ref: "dinner", _weak: true },
        hidden: false,
      },
      { _key: "missing", label: "Missing", linkType: "internal", reference: { _ref: "missing", _weak: true } },
      { _key: "room", label: "Alder", linkType: "internal", reference: { _ref: "alder" } },
      { _key: "external", label: "Visit Troutdale", linkType: "external", href: "https://example.com" },
      { _key: "invalid", label: "Invalid", linkType: "relative", href: "//example.com" },
      { _key: "scheme", label: "Invalid scheme", linkType: "external", href: "mailto:info@example.com" },
      { _key: "blank", label: " ", linkType: "relative", href: "/" },
    ] } },
    { _id: "dinner", _type: "menu", slug: { current: "dinner-menu" } },
    { _id: "alder", _type: "room", slug: { current: "alder" }, isPublicPageEnabled: false },
  ];
  assert.deepEqual(resolveSiteNavigation(await readNavigation(dataset)), [
    { _key: "path", label: "Events", href: "/events#upcoming" },
    { _key: "page", label: "Dinner", href: "/restaurant/dinner-menu" },
    { _key: "external", label: "Visit Troutdale", href: "https://example.com" },
  ]);
});

test("the menu uses the hotel address and the restaurant's published hours and notes", () => {
  const dinner = { label: "Dinner", days: "Daily", hours: "5–10 p.m.", note: "Last seating at 9 p.m." };
  const menu = resolveNavigationMenu({
    navigation: {
      links: [{ _key: "rooms", label: "Rooms", linkType: "relative", href: "/rooms", hidden: true }],
    },
    hotel: {
      address: {
        street: "302 Historic Columbia River Highway",
        locality: "Troutdale",
        region: "OR",
        postalCode: "97060",
      },
    },
    restaurant: {
      address: { street: "Side entrance" },
      hours: {
        entries: [
          { _key: "dinner", ...dinner },
          { _key: "draft", label: "Brunch", hours: " " },
        ],
        note: "Holiday hours may vary.",
      },
    },
  });

  assert.deepEqual(menu.items, []);
  assert.deepEqual(menu.address, ["302 Historic Columbia River Highway", "Troutdale, OR 97060"]);
  assert.deepEqual(menu.restaurantHours, {
    entries: [{ key: "dinner", ...dinner }],
    note: "Holiday hours may vary.",
  });
  assert.equal(resolveNavigationMenu({}).restaurantHours.entries.length, 2);
  const noteOnly = resolveNavigationMenu({ restaurant: { hours: { note: "Closed for a private event." } } });
  assert.deepEqual(noteOnly.restaurantHours, {
    entries: [],
    note: "Closed for a private event.",
  });
});

test("room cards keep their content when the public detail page is disabled", () => {
  const room: Room = {
    _id: "room-fir",
    _type: "room",
    title: "Fir",
    slug: { _type: "slug", current: "fir" },
    highlights: ["King bed"],
  };
  const disabled = renderToStaticMarkup(
    createElement(RoomCard, { room: { ...room, isPublicPageEnabled: false } }),
  );
  assert.match(disabled, /King bed/);
  assert.doesNotMatch(disabled, /View room details/);

  const enabled = renderToStaticMarkup(createElement(RoomCard, { room }));
  assert.match(enabled, /href="\/rooms\/fir"[^>]*>View room details<\/a>/);
});

test("Portable Text renders referenced pages and legacy href annotations", async () => {
  const block = {
    _type: "block",
    _key: "intro",
    style: "intro",
    markDefs: [
      { _type: "link", _key: "menu", linkType: "internal", reference: { _ref: "menu-dinner" } },
      { _type: "link", _key: "legacy", href: "/events" },
      { _type: "link", _key: "missing", linkType: "internal", reference: { _ref: "unpublished" } },
    ],
    children: [
      { _type: "span", _key: "menu-text", text: "Dinner menu", marks: ["menu"] },
      { _type: "span", _key: "legacy-text", text: "Events", marks: ["legacy"] },
      { _type: "span", _key: "missing-text", text: "Unpublished page", marks: ["missing"] },
    ],
  };
  const dataset = [
    { _id: "homePage", pageIntro: [block] },
    { _id: "menu-dinner", _type: "menu", slug: { current: "dinner" } },
  ];
  const query = parse(`*[_id == "homePage"][0].pageIntro[]${portableTextBlockProjection}`);
  const value = await (await evaluate(query, { dataset })).get();
  const markup = renderToStaticMarkup(
    createElement(PortableText, { value, components: portableTextComponents }),
  );
  assert.match(markup, /href="\/restaurant\/dinner"[^>]*>Dinner menu<\/a>/);
  assert.match(markup, /href="\/events"[^>]*>Events<\/a>/);
  assert.match(markup, /<\/a>Unpublished page<\/p>/);
});

test("menu feeds omit unresolved or incomplete drafts, including the heading of an empty feed", () => {
  const menu: Menu = {
    _id: "menu-dinner",
    _type: "menu",
    title: "Dinner",
    summary: "Seasonal dishes",
    slug: { _type: "slug", current: "dinner" },
  };
  const incompleteMenus = [
    null,
    { ...menu, slug: undefined },
    { ...menu, slug: null },
    { ...menu, slug: { _type: "slug" as const, current: "" } },
    { ...menu, slug: { _type: "slug" as const, current: "  " } },
  ];
  const renderFeed = (menus?: (Menu | null)[] | null) =>
    renderToStaticMarkup(createElement(PageSections, {
      sections: [{ _type: "menuFeedBlock", title: "Today's menus", menus }],
    }));
  for (const menus of [undefined, null, [], incompleteMenus]) {
    assert.doesNotMatch(renderFeed(menus), /<section/);
  }

  const markup = renderFeed([
    ...incompleteMenus,
    menu,
    { ...menu, _id: "menu-lunch", title: "Lunch", slug: { _type: "slug", current: "lunch" } },
  ]);
  assert.equal((markup.match(/<article/g) || []).length, 2);
  assert.match(markup, /href="\/restaurant\/dinner"/);
  assert.match(markup, /href="\/restaurant\/lunch"/);
  assert.match(markup, /Seasonal dishes/);
  assert.match(markup, /Dinner.*Lunch/);
});

test("menu previews render while draft sections and items are unset", () => {
  const menu: Menu = {
    _id: "drafts.menu-dinner",
    _type: "menu",
    title: "Dinner",
    slug: { _type: "slug", current: "dinner" },
  };

  for (const sections of [undefined, []]) {
    const markup = renderToStaticMarkup(
      createElement(PageTemplate, { document: { ...menu, sections } }),
    );
    assert.doesNotMatch(markup, /class="menu-items"/);
  }

  for (const items of [undefined, null, []]) {
    const markup = renderToStaticMarkup(
      createElement(PageTemplate, {
        document: {
          ...menu,
          sections: [
            { _type: "menuSection", _key: "new", title: "New section", items },
            {
              _type: "menuSection",
              _key: "mains",
              title: "Mains",
              items: [{ name: "Pasta", price: { amount: 24 } }],
            },
          ],
        },
      }),
    );
    assert.match(markup, /<h2>New section<\/h2>/);
    assert.match(markup, /<h3>Pasta<\/h3>/);
    assert.match(markup, /\$24/);
    assert.equal(markup.match(/class="menu-section"/g)?.length, 2);
    assert.doesNotMatch(markup, /menu-sections|flow-columns/);
  }
});

test("menu sections and regular page content render in editorial order with all prices", async () => {
  const menu: Menu = {
    _type: "menu",
    _id: "dinner",
    title: "Dinner",
    slug: { _type: "slug", current: "dinner" },
    summary: "Served from five",
    sections: [
      { _type: "quoteBlock", quote: "Welcome to the table" },
      {
        _type: "menuSection",
        title: "Mains",
        description: "Made in house",
        items: [{ name: "Pasta", price: { amount: 24 } }],
      },
      { _type: "quoteBlock", quote: "Ask about allergens" },
      {
        _type: "menuSection",
        title: "Drinks",
        items: [{
          name: "Pinot noir",
          multiplePrices: true,
          prices: [{ label: "glass", amount: 12.5 }, { label: "bottle", amount: 50 }],
        }],
      },
      { _type: "quoteBlock", quote: "See you soon" },
    ],
  };
  const query = parse(`*[_id == "dinner"][0]{..., ${pageSectionsProjection}}`);
  const document = await (await evaluate(query, { dataset: [menu] })).get();
  const html = renderToStaticMarkup(createElement(PageTemplate, { document }));
  assert.match(html, /Dinner.*Served from five.*Welcome to the table.*Mains.*Made in house.*Pasta.*\$24/);
  assert.match(html, /\$24.*Ask about allergens.*Drinks.*Pinot noir.*\$12\.50 \/ glass.*\$50 \/ bottle.*See you soon/);
  assert.equal(html.match(/Mains/g)?.length, 1);
  assert.doesNotMatch(html, /menu-sections|flow-columns/);
});

test("flow columns preserve a single ordered list of menu, media and reusable blocks", async () => {
  const quote = { _type: "quoteBlock", _key: "copy", quote: "From the garden" };
  const clip = { _id: "file-test-mp4", url: "https://cdn.sanity.io/files/test/production/test.mp4" };
  const dataset = [
    clip,
    { _id: "reuse", _type: "reusableSection", sections: [quote] },
    {
      _id: "dinner",
      sections: [{
        _type: "flowColumns",
        _key: "flow",
        columnCount: 3,
        gap: "grid05",
        contentWidth: "narrow",
        blocks: [
          { _type: "menuSection", title: "Mains", items: [{ name: "Ravioli", price: { amount: 24 } }] },
          { _type: "reference", _key: "link", _ref: "reuse" },
          { _type: "imageBlock", media: { video: { asset: { _ref: clip._id } } } },
          { _type: "quoteBlock", hidden: true, quote: "Invisible" },
          { _type: "menuSection", title: "Dessert", items: [{ name: "Apple pie" }] },
        ],
      }],
    },
  ];
  const query = parse(`*[_id == "dinner"][0]{${pageSectionsProjection}}`);
  const { sections } = await (await evaluate(query, { dataset })).get();
  assert.equal(sections[0].blocks[1]._sourceId, "reuse");
  assert.equal(sections[0].blocks[1]._sourceKey, "copy");
  assert.equal(sections[0].blocks[2].media.videoUrl, clip.url);
  const html = renderToStaticMarkup(createElement(PageSections, { sections }));
  assert.match(html, /data-content-width="narrow"/);
  assert.match(html, /class="flow-columns"/);
  assert.match(html, /--flow-column-count:3/);
  assert.match(html, /--layout-gap:var\(--section-spacing-step-2\)/);
  assert.match(html, /Mains.*Ravioli.*\$24.*From the garden.*<video .*Dessert.*Apple pie/);
  assert.doesNotMatch(html, /Invisible|layout-column|menu-sections/);
});

test("manual rows and flow columns share gap settings and keep distinct layouts", () => {
  const block = { _type: "menuSection", title: "Specials" };
  const html = renderToStaticMarkup(createElement(PageSections, {
    sections: [
      { _type: "flowColumns", gap: "grid0", blocks: [block] },
      { _type: "layoutRow", layout: "33-66", gap: "grid0", reverseOnMobile: true,
        columns: [{ _key: "left", content: [block] }, { _key: "right", content: [block] }] },
      { _type: "flowColumns", blocks: [{ ...block, hidden: true }] },
    ],
  }));
  assert.equal(html.match(/class="flow-columns"/g)?.length, 1);
  assert.match(html, /--flow-column-count:2/);
  assert.equal(html.match(/--layout-gap:var\(--section-spacing-step-0\)/g)?.length, 2);
  assert.match(html, /class="layout-row" data-reverse-mobile="true" data-layout="33-66"/);
  assert.equal(html.match(/class="layout-column"/g)?.length, 2);
});

test("image dimensions follow the Sanity crop instead of the original asset ratio", () => {
  const image = {
    _type: "image",
    asset: { _type: "reference" as const, _ref: "image-photo-1000x800-jpg" },
  };
  assert.deepEqual(getImageDimensions(image), { width: 1000, height: 800 });
  assert.deepEqual(
    getImageDimensions({
      ...image,
      crop: { _type: "sanity.imageCrop", left: 0.1, right: 0.2, top: 0.25, bottom: 0.125 },
    }),
    { width: 700, height: 500 },
  );
  assert.deepEqual(
    getImageDimensions({
      ...image,
      asset: { ...image.asset, _ref: "image-photo-3024x4032-jpg" },
      crop: { _type: "sanity.imageCrop", left: 0, right: 0, top: 0.10338345864661655, bottom: 0.14681765524257692 },
    }),
    { width: 3024, height: 3023 },
  );
  assert.equal(getImageDimensions({ _type: "image" }), null);
});

test("artwork inherits responsive settings and preserves explicit zero and false overrides", () => {
  const image = {
    asset: {
      url: "https://cdn.sanity.io/images/project/dataset/sticker-200x200.png",
    },
  };
  const tabletImage = {
    asset: {
      url: "https://cdn.sanity.io/images/project/dataset/tablet-200x300.png",
    },
  };
  const placements = resolveArtworkPlacements({
    mobile: {
      image,
      width: 30,
      offsetX: 15,
      rotation: -12,
      position: "topRight",
      hidden: true,
    },
    tablet: { image: tabletImage, width: 20 },
    desktop: { offsetX: 0, rotation: 0, hidden: false },
  });
  assert.equal(placements.mobile.image?.asset?.url, image.asset.url);
  assert.equal(placements.desktop.image?.asset?.url, tabletImage.asset.url);
  assert.equal(placements.desktop.width, 20);
  assert.equal(placements.desktop.position, "topRight");
  assert.equal(placements.desktop.offsetX, 0);
  assert.equal(placements.desktop.hidden, false);
  const style = artworkPlacementStyle(placements) as Record<string, string>;
  assert.equal(style["--artwork-rotation-desktop"], "0deg");
  assert.equal(style["--artwork-display-mobile"], "none");
  assert.equal(style["--artwork-display-desktop"], "block");
  assert.equal(style["--artwork-tx-mobile"], "-100%");
  assert.equal(style["--artwork-width-tablet"], "20%");
  assert.equal(
    resolveArtworkPlacements({ desktop: { image } }).mobile.image?.asset?.url,
    image.asset.url,
  );
  assert.match(artworkImageUrl(image, 768) || "", /fit=max&auto=format$/);
});

test("section artwork resolves image assets in sections, columns, and reusable references", async () => {
  const section = {
    _key: "copy",
    _type: "richTextBlock",
    artwork: [
      {
        _key: "badge",
        cmsName: "Internal badge name",
        layer: "foreground",
        desktop: {
          image: {
            _type: "image",
            asset: { _type: "reference", _ref: "image-sticker" },
          },
        },
      },
    ],
  };
  const dataset = [
    {
      _id: "image-sticker",
      _type: "sanity.imageAsset",
      url: "https://cdn.sanity.io/images/project/dataset/sticker-200x200.png",
      metadata: { dimensions: { width: 200, height: 200 } },
    },
    { _id: "shared", _type: "reusableSection", sections: [section] },
    {
      _id: "page",
      sections: [
        section,
        { _type: "reference", _ref: "shared", _key: "reuse" },
        {
          _type: "layoutRow",
          columns: [
            {
              cmsName: "Internal column name",
              content: [{ _type: "reference", _ref: "shared", _key: "nested" }],
            },
          ],
        },
      ],
    },
  ];
  const result = await (
    await evaluate(parse(`*[_id == "page"][0]{${pageSectionsProjection}}`), {
      dataset,
    })
  ).get();
  assert.equal(result.sections[2].columns[0].cmsName, undefined);
  for (const item of [
    result.sections[0],
    result.sections[1],
    result.sections[2].columns[0].content[0],
  ]) {
    assert.equal(item.artwork[0].cmsName, undefined);
    assert.equal(
      item.artwork[0].desktop.image.asset.metadata.dimensions.width,
      200,
    );
    const markup = renderToStaticMarkup(
      createElement(PageSections, { sections: [item] }),
    );
    assert.match(markup, /data-has-artwork="true"/);
    assert.match(
      markup,
      /class="section-artwork" aria-hidden="true" data-layer="foreground"/,
    );
    assert.match(markup, /<source media="\(min-width: 1024px\)"/);
    assert.match(markup, /alt=""/);
    assert.doesNotMatch(markup, /data-artwork-overflow="visible"/);
  }
  assert.equal(
    renderToStaticMarkup(
      createElement(SectionArtwork, { artwork: [{ mobile: {} }] }),
    ),
    "",
  );
});

test("page widths normalize old defaults and expose four explicit section widths", () => {
  assert.equal(resolveSectionWidth(), "document");
  assert.equal(resolveSectionWidth("default"), "document");
  for (const contentWidth of ["bleed", "full", "document", "narrow"] as const) {
    const markup = renderToStaticMarkup(
      createElement(PageSections, {
        sections: [
          {
            _key: contentWidth,
            _type: "richTextBlock",
            contentWidth,
            content: [],
          },
        ],
      }),
    );
    assert.match(markup, new RegExp(`data-content-width="${contentWidth}"`));
  }
});

test("preview guides start checked and keep decorative markup hidden from accessibility", () => {
  const markup = renderToStaticMarkup(createElement(PreviewGrid));
  assert.match(markup, /type="checkbox"[^>]*checked/);
  assert.match(markup, /class="preview-grid" aria-hidden="true"/);
  assert.equal((markup.match(/<span>/g) || []).length, 12);
});

test("gallery image controls find their mode through keyed columns and reusable documents", () => {
  const gallery = {
    _type: "galleryBlock",
    _key: "gallery",
    displayMode: "repeater",
    images: [{ _key: "image" }],
  };
  const document = {
    _id: "page",
    _type: "page",
    _createdAt: "",
    _updatedAt: "",
    _rev: "",
    sections: [
      { _key: "row", columns: [{ _key: "column", content: [gallery] }] },
    ],
  };
  const path = [
    "sections",
    { _key: "row" },
    "columns",
    { _key: "column" },
    "content",
    { _key: "gallery" },
    "images",
    { _key: "image" },
    "size",
  ];
  assert.equal(
    galleryModeForImageField({
      document,
      path,
      parent: {},
      value: undefined,
      currentUser: null,
    }),
    "repeater",
  );
  assert.equal(
    galleryModeForImageField({
      document: { ...document, _type: "reusableSection", sections: [gallery] },
      path: [
        "sections",
        { _key: "gallery" },
        "images",
        { _key: "image" },
        "size",
      ],
      parent: {},
      value: undefined,
      currentUser: null,
    }),
    "repeater",
  );
});

test("saved Portable Text bodies render through the current plain-text section contract", async () => {
  const body = [
    {
      _type: "block",
      _key: "copy",
      style: "normal",
      markDefs: [],
      children: [
        { _type: "span", _key: "text", text: "A slower stay.", marks: [] },
      ],
    },
  ];
  const section = {
    _type: "imageTextBlock",
    _key: "split",
    title: "Stay",
    body,
  };
  const dataset = [
    { _id: "shared", _type: "reusableSection", sections: [section] },
    {
      _id: "page",
      hero: { body },
      sections: [
        section,
        {
          _type: "imageTextBlock",
          _key: "plain",
          body: "Plain text still works.",
        },
        {
          _type: "imageGridBlock",
          _key: "cards",
          cards: [{ _key: "card", body }],
        },
        { _type: "reference", _ref: "shared", _key: "reuse" },
        {
          _type: "layoutRow",
          columns: [
            {
              content: [
                section,
                { _type: "reference", _ref: "shared", _key: "nested-reuse" },
              ],
            },
          ],
        },
      ],
    },
  ];
  const result = await (
    await evaluate(
      parse(
        `*[_id == "page"][0]{${pageHeroProjection}, ${pageSectionsProjection}}`,
      ),
      { dataset },
    )
  ).get();
  const markup = renderToStaticMarkup(
    createElement(ImageTextBlockSection, {
      section: result.sections[0],
      textAlignClass: "text-align-left",
    }),
  );
  assert.match(markup, /A slower stay\./);
  assert.equal(result.sections[0].body, "A slower stay.");
  assert.equal(result.sections[1].body, "Plain text still works.");
  assert.equal(result.sections[2].cards[0].body, "A slower stay.");
  assert.equal(result.sections[3].body, "A slower stay.");
  assert.equal(result.sections[4].columns[0].content[0].body, "A slower stay.");
  assert.equal(result.sections[4].columns[0].content[1].body, "A slower stay.");
  assert.equal(result.hero.body, "A slower stay.");
});

test("the crest renders without React SVG attribute warnings", () => {
  const messages: unknown[][] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    messages.push(args);
  };
  try {
    const markup = renderToStaticMarkup(createElement(CrestHatched));
    assert.match(markup, /clip-path=/);
    assert.deepEqual(messages, []);
  } finally {
    console.error = original;
  }
});

test("GROQ resolves reusable sections and links at both page and column levels", async () => {
  const section = {
    _key: "shared-content",
    _type: "imageTextBlock",
    callsToAction: [
      {
        linkType: "internal",
        reference: { _type: "reference", _ref: "dining" },
      },
    ],
  };
  const reference = { _type: "reference", _ref: "shared", _key: "ref" };
  const dataset = [
    { _id: "shared", _type: "reusableSection", sections: [section] },
    {
      _id: "dining",
      _type: "page",
      cmsName: "Internal dining name",
      title: "Dining",
      slug: { current: "dining" },
    },
    {
      _id: "home",
      sections: [
        reference,
        {
          _type: "layoutRow",
          _key: "row",
          columns: [{ _key: "left", content: [reference] }],
        },
      ],
    },
  ];
  const result = await (
    await evaluate(parse(`*[_id == "home"][0]{${pageSectionsProjection}}`), {
      dataset,
    })
  ).get();
  assert.equal(result.sections[0]._type, "imageTextBlock");
  assert.equal(result.sections[0]._key, "ref");
  assert.equal(result.sections[0]._sourceId, "shared");
  assert.equal(result.sections[0]._sourceKey, "shared-content");
  assert.equal(result.sections[0].callsToAction[0].reference.title, "Dining");
  assert.equal(result.sections[0].callsToAction[0].reference.cmsName, undefined);
  assert.equal(
    result.sections[0].callsToAction[0].reference.slug.current,
    "dining",
  );
  assert.equal(
    result.sections[1].columns[0].content[0].callsToAction[0].reference._id,
    "dining",
  );
});

test("spacing preserves explicit zero and emits only recognized design tokens", () => {
  assert.deepEqual(
    sectionSpacingStyle({
      base: { bottom: "none", left: "gutter" },
      tablet: { top: "lg", bottom: "gutter2" },
      desktop: { right: "section", bottom: "gutter4" },
    }),
    {
      "--section-bottom-base": "0",
      "--section-left-base": "var(--gutter)",
      "--section-top-tablet": "var(--space-lg)",
      "--section-bottom-tablet": "calc(var(--gutter) * 2)",
      "--section-right-desktop": "var(--section-space)",
      "--section-bottom-desktop": "calc(var(--gutter) * 4)",
    },
  );
  assert.deepEqual(sectionSpacingStyle({ base: { top: "bad" as never } }), {});
  assert.deepEqual(
    sectionSpacingStyle({
      base: { left: "grid0", right: "grid05" },
      desktop: { left: "grid1", right: "grid2" },
    }),
    {
      "--section-left-base": "var(--section-spacing-step-0)",
      "--section-right-base": "var(--section-spacing-step-2)",
      "--section-left-desktop": "var(--section-spacing-step-4)",
      "--section-right-desktop": "var(--section-spacing-step-8)",
    },
  );
});

test("Studio routes stay out of the public sitemap and CMS redirects", () => {
  const studio = { _id: "studio", _type: "page", slug: { current: "studio" } };
  assert.deepEqual(buildSitemap([studio], "https://hotel.example"), []);
  for (const source of ["/studio", "/studio/structure"]) {
    assert.equal(resolveCmsRedirect(source, [{ source, destination: "/" }]), undefined);
  }
});

test("redirects collapse chains, preserve temporary status, and reject cycles and unsafe addresses", () => {
  assert.deepEqual(
    resolveCmsRedirect("/old/", [
      { source: "/old", destination: "/middle" },
      { source: "/middle", destination: "/restaurant", permanent: false },
    ]),
    { destination: "/restaurant", permanent: false },
  );
  assert.equal(
    resolveCmsRedirect("/a", [
      { source: "/a", destination: "/b" },
      { source: "/b", destination: "/a" },
    ]),
    undefined,
  );
  assert.equal(
    resolveCmsRedirect("/a", [
      { source: "/a", destination: "/b" },
      { source: "/a/", destination: "/c" },
    ]),
    undefined,
  );
  for (const destination of [
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "https://user:pass@example.com",
  ]) {
    assert.equal(validRedirectDestination(destination), false);
  }
});

test("sitemap excludes hidden rooms, noindex, redirected and ambiguous routes", () => {
  const document = {
    _id: "homePage",
    _type: "homePage",
    _updatedAt: "2026-12-01T00:00:00Z",
  };
  const sitemap = buildSitemap(
    [
      document,
      {
        _id: "room",
        _type: "room",
        slug: { current: "private" },
        isPublicPageEnabled: false,
      },
      {
        _id: "noindex",
        _type: "page",
        slug: { current: "secret" },
        seo: { noIndex: true },
      },
      { _id: "old", _type: "page", slug: { current: "old" } },
      { _id: "offer", _type: "offer", slug: { current: "winter" } },
      {
        _id: "duplicate",
        _type: "page",
        section: "offers",
        slug: { current: "winter" },
      },
      { _id: "restaurantPage", _type: "restaurantPage" },
      { _id: "faq", _type: "page", section: "rooms", slug: { current: "faq" } },
    ],
    "https://hotel.example",
    [{ source: "/old", destination: "/restaurant" }],
  );
  assert.deepEqual(
    sitemap.map(({ url }) => url),
    [
      "https://hotel.example/",
      "https://hotel.example/restaurant",
      "https://hotel.example/rooms/faq",
    ],
  );
  assert.equal(sitemap[0].lastModified, document._updatedAt);
});

test("metadata applies page overrides and site defaults with canonical and social URLs", () => {
  process.env.NEXT_PUBLIC_SITE_URL = "https://hotel.example";
  const metadata = metadataForSeo(
    { metaTitle: "Dine with us", noIndex: true },
    {
      path: "/restaurant",
      title: "Restaurant",
      settings: { seo: { metaDescription: "Local ingredients" } },
    },
  );
  assert.equal(metadata.title, "Dine with us");
  assert.equal(metadata.description, "Local ingredients");
  assert.equal(
    metadata.alternates?.canonical,
    "https://hotel.example/restaurant",
  );
  assert.equal((metadata.robots as { index: boolean }).index, false);
  assert.equal(metadata.openGraph?.url, "https://hotel.example/restaurant");
});

test("JSON-LD uses authoritative fields, omits absent businesses, and escapes script boundaries", () => {
  process.env.NEXT_PUBLIC_SITE_URL = "https://hotel.example";
  assert.equal(businessStructuredData({}), undefined);
  const settings = {
    hotel: { name: "Reynard", address: { locality: "Troutdale" } },
  };
  const data = businessStructuredData(settings);
  assert.equal(data?.["@graph"].length, 1);
  assert.equal(data?.["@graph"][0]?.["@type"], "Hotel");
  const event = eventStructuredData(
    {
      _id: "event",
      _type: "event",
      title: "Dinner",
      slug: { _type: "slug", current: "dinner" },
      startDateTime: "2026-12-20T18:00:00-08:00",
      status: "cancelled",
    },
    settings,
  );
  assert.equal(event?.eventStatus, "https://schema.org/EventCancelled");
  assert.equal(
    serializeJsonLd({ name: "</script><script>alert(1)</script>" }).includes(
      "<",
    ),
    false,
  );
});

test("both column layouts skip hidden feeds and preserve visible feed limits", () => {
  const sections = visibleSections([
    {
      _type: "layoutRow",
      hidden: true,
      columns: [
        { _key: "hidden", content: [{ _type: "eventFeedBlock", limit: 9 }] },
      ],
    },
    {
      _type: "layoutRow",
      columns: [
        {
          _key: "visible",
          content: [
            { _type: "eventFeedBlock", limit: 5 },
            { _type: "eventFeedBlock", hidden: true, limit: 8 },
          ],
        },
      ],
    },
    { _type: "flowColumns", hidden: true, blocks: [{ _type: "eventFeedBlock", limit: 12 }] },
    {
      _type: "flowColumns",
      blocks: [
        { _type: "eventFeedBlock", limit: 7 },
        { _type: "eventFeedBlock", hidden: true, limit: 10 },
      ],
    },
  ]);
  assert.deepEqual(
    sections
      .filter(({ _type }) => _type === "eventFeedBlock")
      .map(({ limit }) => limit),
    [5, 7],
  );
});

test("event cards and details share the public title, type, image and Pacific date", async () => {
  const event: Event = {
    _id: "supper",
    _type: "event",
    slug: { _type: "slug", current: "supper" },
    title: "Courtyard Supper",
    eventType: "dinner",
    startDateTime: "2027-08-07T01:00:00Z",
    endDateTime: "2027-08-07T04:00:00Z",
    heroImage: { _type: "image", alt: "Courtyard table" },
    venueType: "outdoorSpace",
    summary: "Dinner under the trees.",
    sections: [
      { _type: "quoteBlock", quote: "A seasonal menu" },
      { _type: "quoteBlock", quote: "Hidden details", hidden: true },
      { _type: "eventFeedBlock", limit: 1 },
    ],
  };
  const card = await (
    await evaluate(parse(`*[0]{_id, _type, title, slug, ${eventCardProjection}}`), {
      dataset: [event],
    })
  ).get();
  assert.deepEqual(card.heroImage, event.heroImage);
  assert.equal(card.summary, undefined);
  assert.equal(card.sections, undefined);
  const listing = renderToStaticMarkup(createElement(EventCard, { event }));
  const detail = renderToStaticMarkup(
    createElement(PageTemplate, {
      document: event,
      upcomingEvents: [{ ...card, _id: "music", title: "Evening Jazz" }],
    }),
  );
  for (const html of [listing, detail]) {
    assert.match(html, /Courtyard Supper/);
    assert.match(html, /Dinner/);
    assert.match(html, /August 6, 2027/);
    assert.doesNotMatch(html, /outdoorSpace|Hidden details/);
  }
  assert.match(listing, /href="\/events\/supper"/);
  assert.doesNotMatch(listing, /Dinner under the trees|A seasonal menu|6:00/);
  assert.match(detail, /6:00.*9:00/);
  assert.match(detail, /Dinner under the trees.*A seasonal menu.*Evening Jazz/);
});

test("event feeds filter by document type and time before applying the limit", async () => {
  const timestamp = new Date("2027-02-10T18:00:00Z");
  const event = {
    _type: "event",
    title: "Music Night",
    eventType: "music",
    startDateTime: "2027-02-10T19:00:00Z",
    slug: { current: "music-night" },
  };
  const dataset = [
    {
      ...event,
      _id: "ordinary",
      _type: "page",
      section: "events",
      status: "scheduled",
    },
    { ...event, _id: "overview", _type: "eventsPage" },
    {
      ...event,
      _id: "past",
      startDateTime: "2026-08-06T18:00:00-07:00",
      status: "scheduled",
    },
    {
      ...event,
      _id: "ended",
      startDateTime: "2027-02-10T17:00:00Z",
      endDateTime: timestamp.toISOString(),
    },
    {
      ...event,
      _id: "ongoing",
      startDateTime: "2027-02-10T17:00:00Z",
      endDateTime: "2027-02-10T18:30:00Z",
    },
    { ...event, _id: "cancelled", status: "cancelled" },
    { ...event, _id: "incomplete", slug: null },
    {
      ...event,
      _id: "undated",
      startDateTime: null,
      endDateTime: "2027-02-10T19:00:00Z",
    },
    { ...event, _id: "later", startDateTime: "2027-02-10T12:00:00-08:00" },
    { ...event, _id: "sold-out", status: "soldOut" },
    { ...event, _id: "no-status", startDateTime: "2027-02-10T18:45:00Z" },
  ];
  const fetchEvents = async (limit: number) => {
    const params = { limit };
    const query = parse(upcomingEventsQuery, { params });
    return (
      await evaluate(query, { dataset, params, timestamp })
    ).get() as Promise<Event[]>;
  };
  const all = await fetchEvents(20);
  assert.deepEqual(
    all.map(({ _id }) => _id),
    ["ongoing", "no-status", "sold-out", "later"],
  );
  assert.deepEqual(await fetchEvents(2), all.slice(0, 2));
  assert.match(
    renderToStaticMarkup(createElement(EventCard, { event: all[2] })),
    /Sold out/,
  );
  const mixed = renderToStaticMarkup(
    createElement(PageSections, {
      sections: [{ _type: "eventFeedBlock", limit: 1 }],
      upcomingEvents: [
        {
          ...all[0],
          _type: "page",
          title: "Ordinary page",
        } as unknown as Event,
        ...all,
      ],
    }),
  );
  assert.match(mixed, /Music Night/);
  assert.doesNotMatch(mixed, /Ordinary page/);
  const empty = renderToStaticMarkup(
    createElement(PageSections, {
      sections: [{ _type: "eventFeedBlock", title: "What's on" }],
      upcomingEvents: [],
    }),
  );
  assert.doesNotMatch(empty, /<section/);
});

test("room, offer, artist and menu feeds preserve selections and exclude ordinary pages", async () => {
  for (const type of ["room", "offer", "artist", "menu"]) {
    const field = `${type}s`;
    const parent = type === "menu" ? "restaurant" : field;
    const listing = {
      _type: type,
      title: "First choice",
      cmsName: "Staff name",
      slug: { current: "first" },
      summary: "Card introduction",
      heroImage: { _type: "sectionImage", alt: "Card photo" },
    };
    const invalid = ["page", "wrong", "missing", "incomplete"];
    if (type === "room") invalid.push("hidden");
    const feed = (ids: string[]) => ({
      _type: `${type}FeedBlock`,
      title: "Listings",
      [field]: ids.map((_ref) => ({ _type: "reference", _ref })),
    });
    const dataset = [
      { ...listing, _id: "page", _type: "page", section: parent },
      { ...listing, _id: "wrong", _type: "event" },
      { ...listing, _id: "incomplete", slug: null },
      { ...listing, _id: "hidden", status: "hidden" },
      {
        ...listing,
        _id: "second",
        title: "Second choice",
        slug: { current: "second" },
        isPublicPageEnabled: false,
      },
      { ...listing, _id: "first" },
      {
        _id: "reusable",
        _type: "reusableSection",
        sections: [feed(["first"])],
      },
      {
        _id: "overview",
        sections: [
          feed([...invalid, "second", "first"]),
          feed(invalid),
          { _type: "reference", _ref: "reusable", _key: "reuse" },
        ],
      },
    ];
    const result = await (
      await evaluate(
        parse(`*[_id == "overview"][0]{${pageSectionsProjection}}`),
        { dataset },
      )
    ).get();
    const [ordered, empty, reused] = result.sections;
    assert.deepEqual(
      ordered[field].map(({ _id }) => _id),
      ["second", "first"],
    );
    assert.equal(ordered[field][0].cmsName, undefined);
    assert.equal(ordered[field][0].heroImage.alt, "Card photo");
    assert.equal(reused[field][0]._id, "first");
    const html = renderToStaticMarkup(
      createElement(PageSections, { sections: [ordered] }),
    );
    assert.match(html, /Second choice.*First choice/);
    assert.match(html, /Card introduction/);
    assert.ok(html.includes(`href="/${parent}/first"`));
    assert.equal(html.includes(`href="/${parent}/second"`), type !== "room");
    assert.doesNotMatch(
      renderToStaticMarkup(createElement(PageSections, { sections: [empty] })),
      /Listings/,
    );
  }
});

test("room, offer, artist and menu pages render the introduction and ordered sections", () => {
  for (const type of ["room", "offer", "artist", "menu"] as const) {
    const html = renderToStaticMarkup(
      createElement(PageTemplate, {
        document: {
          _type: type,
          _id: type,
          slug: { _type: "slug", current: "sample" },
          title: "Sample title",
          summary: "Short introduction",
          sections: [
            { _type: "quoteBlock", quote: "First section" },
            { _type: "quoteBlock", quote: "Private section", hidden: true },
            { _type: "eventFeedBlock" },
          ],
        },
        upcomingEvents: [
          {
            _type: "event",
            _id: "music",
            title: "Music Night",
            slug: { _type: "slug", current: "music-night" },
          },
        ],
      }),
    );
    assert.match(
      html,
      /Sample title.*Short introduction.*First section.*Music Night/,
    );
    assert.doesNotMatch(html, /Private section/);
  }
});

test("media resolves Sanity files in heroes, mixed galleries, split sections and reusable columns", async () => {
  const url = "https://cdn.sanity.io/files/example/production/clip.mp4";
  const file = { _type: "sanity.fileAsset", _id: "file-clip-mp4", url };
  const media = {
    video: { asset: { _type: "reference", _ref: file._id } },
    alt: "Fountain in the courtyard",
    caption: "At dusk",
    credit: "Hotel Reynard",
  };
  const image = {
    asset: { _ref: "image-abc-1200x800-jpg", _type: "reference" },
    crop: { top: 0.25, bottom: 0, left: 0, right: 0 },
    hotspot: { x: 0.4, y: 0.6 },
  };
  const reusable = {
    _id: "feature",
    _type: "reusableSection",
    sections: [{ _key: "clip", _type: "imageBlock", media }],
  };
  const page = {
    _id: "page",
    _type: "page",
    title: "Courtyard",
    hero: { media },
    sections: [
      { _type: "imageTextBlock", title: "An evening outside", media },
      {
        _type: "galleryBlock",
        images: [
          { _key: "still", image, alt: "The garden" },
          { _key: "film", ...media, image, fullWidth: true },
        ],
      },
      {
        _type: "layoutRow",
        columns: [{ content: [{ _type: "reference", _ref: reusable._id }] }],
      },
    ],
  };
  const query = parse(`*[_id == "page"][0]{..., ${pageHeroProjection}, ${pageSectionsProjection}}`);
  const result = await (await evaluate(query, { dataset: [file, page, reusable] })).get();
  const [split, gallery, row] = result.sections;
  assert.equal(result.hero.media.videoUrl, url);
  assert.equal(split.media.videoUrl, url);
  assert.equal(row.columns[0].content[0].media.videoUrl, url);
  const [still, film] = gallery.images;
  assert.equal(still.videoUrl, null);
  assert.equal(still.alt, "The garden");
  assert.deepEqual(still.crop, image.crop);
  assert.equal(film.videoUrl, url);
  assert.deepEqual(film.asset, image.asset);
  assert.deepEqual(film.hotspot, image.hotspot);
  assert.equal(film.fullWidth, true);
  assert.equal(film._key, "film");

  const html = renderToStaticMarkup(createElement(PageTemplate, {
    document: { ...result, sections: [split, row] },
  }));
  assert.equal(html.match(/<video /g)?.length, 3);
  assert.match(html, /aria-label="Fountain in the courtyard"/);
  assert.match(html, /src="https:\/\/cdn.sanity.io\/files\/example\/production\/clip.mp4"/);
  assert.match(html, /controls=""/);
  assert.match(html, /playsInline=""/i);
  assert.doesNotMatch(html, / muted=""| loop=""/);
  assert.match(html, /At dusk/);
  assert.match(html, /Hotel Reynard/);
});

test("every gallery layout shows video-only items and provides playback without full controls", () => {
  const clip = {
    _key: "clip",
    videoUrl: "https://cdn.sanity.io/files/example/production/clip.mp4",
    autoplay: true,
    loop: true,
    muted: false,
    controls: false,
  };
  for (const displayMode of ["grid", "repeater", "stickyScroll", "vertical", "custom"] as const) {
    const html = renderToStaticMarkup(createElement(PageSections, {
      sections: [{ _type: "galleryBlock", displayMode, images: [{}, clip] }],
    }));
    assert.equal(html.match(/<figure /g)?.length, 1, displayMode);
    assert.match(html, /<video .*muted=""/, displayMode);
    assert.match(html, / loop=""/);
    assert.doesNotMatch(html, / controls=""/);
    assert.match(html, /aria-label="Play video"/);
  }
});
