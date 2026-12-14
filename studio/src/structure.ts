import {BookIcon} from '@sanity/icons/Book'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {CogIcon} from '@sanity/icons/Cog'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {HomeIcon} from '@sanity/icons/Home'
import {TagIcon} from '@sanity/icons/Tag'
import {UserIcon} from '@sanity/icons/User'
import type {StructureResolver} from 'sanity/structure'
import {siteSections} from '../../shared/content-routes'

const sectionIcons = {
  rooms: HomeIcon,
  offers: TagIcon,
  restaurant: BookIcon,
  events: CalendarIcon,
  artists: UserIcon,
}

export const deskStructure: StructureResolver = (S) =>
  S.list()
    .title('Website')
    .items([
      S.listItem()
        .id('home')
        .title('Home /')
        .icon(HomeIcon)
        .child(
          S.list()
            .title('Home')
            .items([
              S.listItem()
                .title('Choose home page')
                .icon(HomeIcon)
                .child(S.editor().schemaType('homeSettings').documentId('homeSettings')),
              S.listItem()
                .title('Home pages')
                .icon(DocumentTextIcon)
                .schemaType('homePage')
                .child(S.documentTypeList('homePage').title('Home pages')),
            ]),
        ),
      ...siteSections.map((section) =>
        S.listItem()
          .id(section.id)
          .title(`${section.title} /${section.id}`)
          .icon(sectionIcons[section.id])
          .child(
            S.list()
              .id(section.id)
              .title(section.title)
              .items([
                S.listItem()
                  .id(`${section.id}-overview`)
                  .title(`Overview /${section.id}`)
                  .icon(sectionIcons[section.id])
                  .child(
                    S.editor().schemaType(section.landingType).documentId(section.landingType),
                  ),
                S.listItem()
                  .id(`${section.id}-children`)
                  .title('Child pages')
                  .icon(DocumentTextIcon)
                  .child(
                    S.documentList()
                      .id(`${section.id}-children`)
                      .title(`${section.title} child pages`)
                      .filter('_type == $detailType || (_type == "page" && section == $section)')
                      .params({detailType: section.detailType, section: section.id})
                      .defaultOrdering([{field: 'title', direction: 'asc'}])
                      .initialValueTemplates([
                        S.initialValueTemplateItem(section.detailType),
                        S.initialValueTemplateItem(`page-${section.id}`),
                      ]),
                  ),
              ]),
          ),
      ),
      S.listItem()
        .id('root-pages')
        .title('Other top-level pages')
        .icon(DocumentTextIcon)
        .child(
          S.documentList()
            .id('root-pages')
            .title('Other top-level pages')
            .schemaType('page')
            .filter('_type == "page" && coalesce(section, "root") == "root"')
            .initialValueTemplates([S.initialValueTemplateItem('page')]),
        ),
      S.listItem()
        .title('Reusable sections')
        .schemaType('reusableSection')
        .child(S.documentTypeList('reusableSection')),
      S.listItem().title('Redirects').schemaType('redirect').child(S.documentTypeList('redirect')),
      S.divider(),
      S.listItem()
        .id('settings')
        .title('Site settings')
        .icon(CogIcon)
        .child(S.editor().schemaType('siteSettings').documentId('siteSettings')),
    ])
