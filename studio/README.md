# Studio

Sanity Studio workspace for Hotel Reynard.

## Commands

```bash
npm run dev --workspace=@hotelreynard/studio
npm run build --workspace=@hotelreynard/studio
npm run seed:import --workspace=@hotelreynard/studio
```

Or from this folder:

```bash
npm run dev
npm run build
npm run seed:import
```

## Development scaffold

Run `npm run seed:import` from the repository root with a signed-in Sanity CLI.
It replaces the published documents in [siteScaffold.json](src/seed/siteScaffold.json)
in `crk7lj2q/development` in a single transaction. Other documents and drafts are left alone.
It requires the listed development media to exist without the `DELETE` tag. It never uploads
or deletes media.

The December 15, 2026 scaffold uses the production homepage, Dinner and Lunch, eight reusable
menu sections, the two updated development demos, and development settings without navigation.
The homepage uses all 24 original production images. Seven were already in development
and 17 were copied from the production export. The media list contains only Sanity IDs.
Keep both December 15 exports for recovery if the dataset itself is removed.

## Environment

Expected env vars:

- `SANITY_STUDIO_PROJECT_ID`
- `SANITY_STUDIO_DATASET`
- `SANITY_STUDIO_SITE_PREVIEW_URL`

CLI config lives in [sanity.cli.ts](/Users/vinh/dev/reynard/hotelreynard/studio/sanity.cli.ts).
Studio config lives in [sanity.config.ts](/Users/vinh/dev/reynard/hotelreynard/studio/sanity.config.ts).

## Structure

- [src/schemaTypes](/Users/vinh/dev/reynard/hotelreynard/studio/src/schemaTypes): schema registry, documents, and objects
- [src/structure](/Users/vinh/dev/reynard/hotelreynard/studio/src/structure): desk structure
- [scripts](/Users/vinh/dev/reynard/hotelreynard/studio/scripts): one-off studio scripts

## Notes

- Studio uses Sanity 7 and requires Node.js 22.21 or later.
- Both Studios use [src/config.ts](src/config.ts) for Presentation, plugins and schemas.
  See [Embedded Studio](../README.md#embedded-studio) for the Next.js route.
- Shared schema primitives live under `src/schemaTypes/objects`.
