import {media} from 'sanity-plugin-media'
import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {defineDocuments, defineLocations, presentationTool, type DocumentResolver} from 'sanity/presentation'
import {structureTool} from 'sanity/structure'
import {documentPath, siteSections} from '../shared/content-routes'
import {studioDataset, studioProjectId, studioSitePreviewUrl} from './src/env'
import {schemaTypes} from './src/schemaTypes'
import {deskStructure} from './src/structure'

const singletonTypes = new Set<string>([
  'siteSettings',
  'homePage',
  ...siteSections.map((section) => section.landingType),
])
const routableTypes = [
  'homePage',
  'page',
  ...siteSections.flatMap((section) => [section.landingType, section.detailType]),
]

export default defineConfig({
  name: 'hotelreynard-studio',
  title: 'Hotel Reynard Studio',
  projectId: studioProjectId,
  dataset: studioDataset,
  plugins: [
    structureTool({structure: deskStructure}),
    presentationTool({
      previewUrl: {
        initial: studioSitePreviewUrl,
        previewMode: {enable: '/api/draft-mode/enable'},
      },
      resolve: {
        mainDocuments: defineDocuments([
          {route: '/', type: 'homePage'},
          ...siteSections.flatMap((section): DocumentResolver[] => [
            {
              route: `/${section.id}`,
              resolve: () => ({
                filter: '_type == $type && _id == $id',
                params: {type: section.landingType, id: section.landingType},
              }),
            },
            {
              route: `/${section.id}/:slug`,
              resolve: ({params}) => ({
                filter: 'slug.current == $slug && (_type == $detailType || (_type == "page" && section == $section))',
                params: {slug: params.slug, detailType: section.detailType, section: section.id},
              }),
            },
          ]),
          {
            route: '/:slug',
            resolve: ({params}) => ({
              filter: '_type == "page" && coalesce(section, "root") == "root" && slug.current == $slug',
              params: {slug: params.slug},
            }),
          },
        ]),
        locations: Object.fromEntries(routableTypes.map((type) => [
          type,
          defineLocations({
            select: {title: 'title', slug: 'slug.current', section: 'section'},
            resolve: (document) => {
              const href = documentPath({
                _type: type,
                slug: {current: document?.slug},
                section: document?.section,
              })
              return href ? {locations: [{title: document?.title || href, href}]} : null
            },
          }),
        ])),
      },
    }),
    media(),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => [
      ...templates.filter((template) => !singletonTypes.has(template.schemaType)),
      ...siteSections.map((section) => ({
        id: `page-${section.id}`,
        title: `Page under ${section.title}`,
        schemaType: 'page',
        value: {section: section.id},
      })),
    ],
  },
  document: {
    actions: (actions, context) => singletonTypes.has(context.schemaType)
      ? actions.filter(({action}) => action !== 'duplicate' && action !== 'delete')
      : actions,
  },
})
