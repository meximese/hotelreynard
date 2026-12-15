import {media} from 'sanity-plugin-media'
import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {defineDocuments, defineLocations, presentationTool, type DocumentResolver} from 'sanity/presentation'
import {structureTool} from 'sanity/structure'
import {documentPath, selectedHomePageFilter, siteSections} from '../../shared/content-routes'
import {schemaTypes} from './schemaTypes'
import {cmsDisplayName} from './schemaTypes/shared/cmsName'
import {deskStructure} from './structure'

const singletonTypes = new Set<string>([
  'siteSettings',
  'homeSettings',
  ...siteSections.map((section) => section.landingType),
])
const routableTypes = [
  'page',
  ...siteSections.flatMap((section) => [section.landingType, section.detailType]),
]

export function createStudioConfig({
  projectId,
  dataset,
  basePath = '/',
  previewUrl = '/',
}: {
  projectId: string
  dataset: string
  basePath?: string
  previewUrl?: string
}) {
  return defineConfig({
    name: 'hotelreynard-studio',
    title: 'Hotel Reynard Studio',
    projectId,
    dataset,
    basePath,
    plugins: [
      structureTool({structure: deskStructure}),
      presentationTool({
        previewUrl: {
          initial: previewUrl,
          previewMode: {enable: '/api/draft-mode/enable'},
        },
        resolve: {
          mainDocuments: defineDocuments([
            {route: '/', filter: selectedHomePageFilter},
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
          locations: {
            homeSettings: {locations: [{title: 'Home page', href: '/'}]},
            ...Object.fromEntries(routableTypes.map((type) => [
              type,
              defineLocations({
                select: {cmsName: 'cmsName', title: 'title', slug: 'slug.current', section: 'section'},
                resolve: (document) => {
                  const href = documentPath({
                    _type: type,
                    slug: {current: document?.slug},
                    section: document?.section,
                  })
                  const title = cmsDisplayName(type, document?.cmsName, document?.title)
                  return href ? {locations: [{title, href}]} : null
                },
              }),
            ])),
          },
        },
      }),
      media(),
      visionTool(),
    ],
    schema: {
      types: schemaTypes,
      templates: (templates) => [
        ...templates,
        ...siteSections.map((section) => ({
          id: `page-${section.id}`,
          title: `Page under ${section.title}`,
          schemaType: 'page',
          value: {section: section.id},
        })),
      ],
    },
    document: {
      // Keep initial values available when opening a singleton for the first time.
      newDocumentOptions: (options) =>
        options.filter(({templateId}) => !singletonTypes.has(templateId)),
      actions: (actions, {schemaType, documentId}) => {
        // The original is the fallback before the first selection. Allow duplicating it.
        if (schemaType === 'homePage' && documentId === 'homePage') {
          return actions.filter(({action}) => action !== 'delete' && action !== 'unpublish')
        }
        return singletonTypes.has(schemaType)
          ? actions.filter(({action}) => action !== 'duplicate' && action !== 'delete')
          : actions
      },
    },
  })
}
