# Hotel Reynard

Monorepo for the Hotel Reynard website and supporting content tooling.

The primary frontend in this repo is the Next.js app in [site](/Users/vinh/dev/reynard/hotelreynard/site). The repo also includes a Sanity Studio workspace and a shared email package.

## Workspaces

- `site` - Next.js 16 App Router hotel site
- `studio` - Sanity Studio for editorial content
- `packages/email` - shared React email templates used by app API routes

## Getting Started

Use Node.js 22.21 or later for Sanity 7. Install dependencies from the repo root:

```bash
npm install
```

Run the Next.js app:

```bash
npm run dev --workspace=@hotelreynard/site
```

The web app runs at [http://localhost:3000](http://localhost:3000).

Run the web app and Sanity Studio together:

```bash
npm run dev
```

That starts:

- the Next.js app at [http://localhost:3000](http://localhost:3000)
- the Sanity Studio at [http://localhost:3333](http://localhost:3333)

## Environment Templates

- [site/.env.example](/Users/vinh/dev/reynard/hotelreynard/site/.env.example) defines frontend Sanity env vars.
- [studio/env.example](studio/env.example) defines standalone Studio and Presentation settings.

### Embedded Studio

Set `NEXT_PUBLIC_SANITY_STUDIO_EMBEDDED=true` in the site's environment before building
to serve Studio at `/studio`. It uses the site's Sanity project and dataset. Presentation
opens the current site origin, and visual editing links point to `/studio`.
Allow the exact site origin (for example, `http://localhost:3000` or the stable staging
URL) with credentials in Sanity's CORS settings. Omit the `/studio` path.

With the flag unset or `false`, `/studio` returns 404 and visual editing uses
`NEXT_PUBLIC_SANITY_STUDIO_URL`. The standalone Studio runs in either mode and
opens `SANITY_STUDIO_SITE_PREVIEW_URL` in Presentation. Both Studios share
[the same configuration](studio/src/config.ts). Draft previews still require
`NEXT_PUBLIC_SANITY_VISUAL_EDITING_ENABLED=true` and a server-only `SANITY_API_READ_TOKEN`.

## Useful Commands

```bash
# Next.js app
npm run dev --workspace=@hotelreynard/site
npm run build --workspace=@hotelreynard/site
npm run lint --workspace=@hotelreynard/site

# Sanity Studio
npm run dev --workspace=@hotelreynard/studio

# CMS regression checks
npm run test:cms

# Email previews
npm run email:dev
```

## Workspace Notes

- `site` is the active frontend.
- `studio` is the active Sanity workspace used alongside `site`.
- `packages/email` contains the shared email templates used by site API routes.

## NOTE:

The archived Reynard wordmark morph lives in [site/src/components/archive/reynard-wordmark-morph](/Users/vinh/dev/reynard/hotelreynard/site/src/components/archive/reynard-wordmark-morph) with source SVGs in [site/public/archive/reynard-wordmark-morph](/Users/vinh/dev/reynard/hotelreynard/site/public/archive/reynard-wordmark-morph).

## CMS names

**CMS Name** is optional and only identifies content in Studio. Lists and
references use the public **Title** when the name is blank, then the content
type. Changing a CMS name leaves the public heading, slug, and SEO unchanged.

The `cms-names` migration moves existing home page names and editor labels for
reusable sections, decorative artwork, and columns to `cmsName`. It leaves public
titles intact.

## Home page

Under **Home → Home pages**, create a page or duplicate an existing one.
Use **CMS Name** to tell seasonal versions apart. The **Title** field can
appear in search results and social previews.

Under **Home → Choose home page**, select a page and open **Presentation** to
preview the draft at `/`. Publish the page first, then publish the choice to
switch what visitors see. Publishing edits to the selected page updates it in
place. To switch back, select the previous page and publish the choice again.

The original `homePage` document serves `/` until the first selection is published.
Other options have no separate site URLs. Keep unpublished material in drafts.

## CMS layouts

Pages with a Sections field support layout rows, hidden sections, section anchors,
content widths, and responsive padding. Rows contain up to four columns; each column
has its own ordered sections. Mobile stacks columns by default, with an optional
reverse order. Changing a row layout preserves its existing columns.

Demo page content lives in `work/cms-demos/source-pages.json`, including authored
image crops and artwork. Run `node --import tsx work/cms-demos/create-pages.mjs --regenerate`
to validate and replace the two development demo pages and any existing drafts.

Sibling sections have a 48px top margin using `.page-sections > section + section`,
including sections inside columns. Adjust `--section-stack-gap` in
`site/src/app/(site)/editorial-layouts.css` to change that baseline. Slider padding is
additional space inside each section and defaults to zero. Unset tablet/desktop
padding inherits from smaller screens; explicit zero removes padding. Column gap
is controlled on the row.
All four padding sliders are labeled 0–8, mapping to 0–2 grid-guide steps in quarter-step increments.
A step is one guide column plus its gap, derived in CSS from the document width
and the responsive 4/8/12-column guides.
The slider positions map to `--section-spacing-step-0` through
`--section-spacing-step-8` in `site/src/app/(site)/editorial-layouts.css`. Each can be
adjusted individually; `--section-spacing-unit` controls their shared increment.

Reusable sections are ordinary Sanity documents containing one section. Insert a
reference from a page or column. Publish the shared document to update every use.
Rows and references cannot be nested inside a reusable section.

Studio thumbnails are temporary matches from SanityPress. Update the files in both
`studio/static/section-thumbnails` and `site/public/static/section-thumbnails`.
The mapping lives in `studio/src/schemaTypes/objects/shared/sectionMembers.ts`.
Attribution is alongside the images.

### Section widths and preview guides

Content width uses four page rails: Full bleed (edge to edge), Full width (viewport
minus page gutters), Document (up to 1,000px), and Narrow (up to 42rem). Blocks inside
layout columns fill their column. Content width, image size, and block alignment are
hidden there; CSS ignores their saved values without changing the document. Grids,
Image + Text sections, feeds, and galleries are available outside columns. Use an
Image block followed by Rich text for stacked content in a column. Rows control
column gaps; blocks retain their padding and artwork controls. The page shell and sections share CSS grid
tracks, so full bleed does not use overflowing viewport-width elements.

Draft previews start with Grid guides enabled. The checkbox toggles the CSS overlay,
with 4/8/12 document columns by breakpoint, page-width boundaries, and outlines around
the actual layout columns. Guides ignore pointer events and do not appear on ordinary
published pages. They do not need a separate image asset or client-side toggle script.

The former Image repeater is labeled Editorial image pair. It remains available for
staggered large/small image compositions; use a Layout row and image blocks for freely
arranged columns. Image controls appear only for the gallery modes that use them.
New image blocks fill their section by default.

### Section artwork

Every section supports an ordered Decorative artwork list in its Artwork tab,
including layout rows, sections inside columns, and reusable sections. Each image
can sit behind the section content (Background) or above it (Foreground). Layers
are scoped to their section; later items on the same layer appear on top.

Mobile / base sets the image, anchor, percentage width, pixel offsets, rotation,
and visibility. Tablet (768px+) and Desktop (1024px+) inherit unset values from
smaller screens, including the image. If only a larger-screen image is supplied,
it also serves as the base image. Explicit zero and false values override inherited
settings. Transparent PNGs retain their proportions and alpha; CDN resizing never
crops the artwork itself.

Artwork is absolutely positioned and does not add section height. Use section
spacing when more room is needed. Artwork clips to section edges by default;
turn off Clip artwork to section edges to let badges hang outside. These layers
are decorative, hidden from screen readers, and do not intercept clicks or text
selection. Use ordinary content images for information guests need to read.

## Search and structured data

Set `NEXT_PUBLIC_SITE_URL` to the production origin (for example,
`https://your-hotel.example`), without a path. This is required for canonical URLs,
sitemap URLs, and JSON-LD identifiers. Without a configured production origin,
production responses carry `X-Robots-Tag: noindex` and the sitemap stays empty.
Other deployment hosts also receive `noindex`.

Page SEO overrides fall back to Site settings. Titles, descriptions, social images,
canonicals, and No index are connected to the frontend. The sitemap includes only
published, indexable, unambiguous public routes and omits redirected addresses and
disabled room pages.

JSON-LD uses the Hotel and Restaurant details in Site settings, event records,
and page breadcrumbs. Missing facts are omitted. Hours remain editorial text and
are not guessed into machine-readable opening times. No duplicated Markdown or
LLM-specific content is maintained.

Redirects in Studio accept an exact old path and a local path or HTTPS destination.
They are resolved by page routes at render time and cached for up to two minutes;
no redeploy is needed. Draft previews bypass redirects. Chains are collapsed and
cycles/duplicate sources are ignored. The existing code-defined legacy redirects
remain in Next configuration and take precedence. Redirects do not target API or
static asset paths.
