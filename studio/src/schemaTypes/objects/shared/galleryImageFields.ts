import type {ConditionalPropertyCallbackContext} from 'sanity'

export function galleryModeForImageField({
  document,
  path,
}: ConditionalPropertyCallbackContext): string {
  let value: unknown = document
  // Image fields live at <gallery>.images[<key>].<field>, including inside rows.
  for (const segment of path.slice(0, -3)) {
    if (typeof segment === 'object' && '_key' in segment) {
      value = Array.isArray(value) ? value.find((item) => item?._key === segment._key) : undefined
    } else if (value && typeof value === 'object') {
      value = (value as Record<string | number, unknown>)[segment as string | number]
    } else {
      return 'grid'
    }
  }
  return (value as {displayMode?: string} | undefined)?.displayMode || 'grid'
}
