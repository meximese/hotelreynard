import type {PreviewConfig} from 'sanity'
import {cmsDisplayName} from '../../shared/cmsName'
import {specialActionOptions} from './linkFields'

export const referenceSelection = {
  cmsName: 'reference.cmsName',
  pageTitle: 'reference.title',
  pageType: 'reference._type',
}

const linkLabels: Record<string, string> = {
  internal: 'Internal',
  relative: 'Relative',
  external: 'External',
  special: 'Special action',
}

export const linkPreview: PreviewConfig = {
  select: {
    ...referenceSelection,
    label: 'label',
    linkType: 'linkType',
    href: 'href',
    specialAction: 'specialAction',
  },
  prepare({cmsName, pageTitle, pageType, href, label, linkType, specialAction}) {
    const internal = linkType === 'internal'
    const destination = internal
      ? pageType && cmsDisplayName(pageType, cmsName, pageTitle)
      : linkType === 'special'
        ? specialActionOptions.find(({value}) => value === specialAction)?.title
        : href
    const typeLabel = linkLabels[linkType] || 'Link'

    return {
      title: label || destination || 'Choose a destination',
      subtitle: label && destination ? `${typeLabel} • ${destination}` : typeLabel,
    }
  },
}
