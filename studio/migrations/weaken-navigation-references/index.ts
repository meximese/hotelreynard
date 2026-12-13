import {at, defineMigration, set} from 'sanity/migrate'

export default defineMigration({
  title: 'Weaken existing navigation references',
  documentTypes: ['siteSettings'],
  migrate: {
    object(node, path) {
      if (
        path.length !== 4 ||
        path[0] !== 'navigation' ||
        path[1] !== 'links' ||
        path[3] !== 'reference' ||
        node._type !== 'reference'
      ) {
        return
      }

      const patches = []
      if (node._weak !== true) patches.push(at('_weak', set(true)))

      // A draft reference can still be configured to become strong when published.
      const pending = node._strengthenOnPublish
      if (
        pending &&
        typeof pending === 'object' &&
        !Array.isArray(pending) &&
        (!('weak' in pending) || pending.weak !== true)
      ) {
        patches.push(at('_strengthenOnPublish.weak', set(true)))
      }

      return patches
    },
  },
})
