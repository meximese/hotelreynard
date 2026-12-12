import {createClient} from '@sanity/client'

async function main() {
  process.loadEnvFile('studio/.env.local')
  process.loadEnvFile('site/.env.local')
  const client = createClient({
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET,
    token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_AUTH_TOKEN,
    apiVersion: '2026-07-01', useCdn: false,
  })
  if (client.config().dataset !== 'development') throw new Error('This update is only for the development demo.')
  const page = await client.getDocument('page-test')
  if (!page || page.slug?.current !== 'test') throw new Error('Test page not found.')
  const duplicateTitles = ['Image grid — center alignment', 'Image grid — bottom alignment']
  const sections = page.sections
    .filter((section) => !(section._type === 'imageGridBlock' && duplicateTitles.includes(section.title)))
    .map((section) => {
      if (section._type !== 'imageGridBlock') return section
      const {verticalAlign, ...grid} = section
      if (grid.title === 'Image grid — top alignment') grid.title = 'Image grid'
      return {...grid, cards: grid.cards.map(({size, blockAlign, ...card}) => card)}
    })
  await client.patch(page._id).ifRevisionId(page._rev).set({sections}).commit()
  console.log(JSON.stringify({updated: page._id, sections: sections.length, imageGrids: sections.filter(s => s._type === 'imageGridBlock').length}))
}

main().catch(error => {
  console.error('Test grid update failed:', error.message)
  process.exitCode = 1
})
