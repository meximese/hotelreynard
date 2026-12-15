import {at, defineMigration, setIfMissing, unset} from 'sanity/migrate'

export default defineMigration({
  title: 'Move editor-only names to cmsName',
  migrate: {
    object(node) {
      let field: 'editorName' | 'title'
      switch (node._type) {
        case 'homePage':
          field = 'editorName'
          break
        case 'reusableSection':
        case 'sectionArtwork':
        case 'layoutColumn':
          field = 'title'
          break
        default:
          return
      }

      const name = node[field]
      if (typeof name !== 'string') return
      if (node.cmsName !== undefined && node.cmsName !== name) return
      return [at('cmsName', setIfMissing(name)), at(field, unset())]
    },
  },
})
