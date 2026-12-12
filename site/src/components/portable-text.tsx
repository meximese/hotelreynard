import type {PortableTextComponents} from '@portabletext/react'
import {BuiLink} from '@/components/ui/actions'
import {resolveSanityLinkHref} from '@/lib/content/links'
import type {SanityLink} from '@/lib/content/types'

export const portableTextMarks = {
  link: ({children, value}) => {
    const link = value as SanityLink | undefined
    const href = resolveSanityLinkHref(link) ?? (link?.linkType == null ? link?.href : undefined)
    if (!href) return <>{children}</>

    return (
      <BuiLink
        href={href}
        target={link?.openInNewTab ? '_blank' : undefined}
        rel={link?.openInNewTab ? 'noreferrer' : undefined}
      >
        {children}
      </BuiLink>
    )
  },
} satisfies PortableTextComponents['marks']

export const portableTextComponents: PortableTextComponents = {
  marks: portableTextMarks,
  block: {
    intro: ({children}) => <p className="type-intro">{children}</p>,
    blockquote: ({children}) => <blockquote>{children}</blockquote>,
  },
}
