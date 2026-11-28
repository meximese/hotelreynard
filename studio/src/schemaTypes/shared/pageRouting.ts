import type {SlugIsUniqueValidator} from 'sanity'
import {reservedRootSlugs, siteSections} from '../../../../shared/content-routes'

export const isUniquePageSlug: SlugIsUniqueValidator = async (slug, context) => {
  const document = context.document
  if (!document) return false

  const section = document._type === 'page'
    ? document.section || 'root'
    : siteSections.find((item) => item.detailType === document._type)?.id
  if (!section) return false
  if (section === 'root' && reservedRootSlugs.includes(slug)) return false

  const detailType = siteSections.find((item) => item.id === section)?.detailType || ''
  const id = document._id.replace(/^drafts\./, '')
  return context.getClient({apiVersion: '2026-07-01'}).fetch<boolean>(
    `!defined(*[
      !(_id in [$id, $draftId]) && slug.current == $slug && (
        (_type == "page" && coalesce(section, "root") == $section) ||
        _type == $detailType
      )
    ][0]._id)`,
    {id, draftId: `drafts.${id}`, slug, section, detailType},
    {perspective: 'raw'},
  )
}

export function validateSlugSegment(slug: {current?: string} | undefined) {
  return !slug?.current || /^[^/?#\s]+$/.test(slug.current)
    ? true
    : 'Enter only the final URL segment, without slashes, spaces, ? or #.'
}
