import fs from 'node:fs/promises'
import {isDeepStrictEqual} from 'node:util'
import {createClient} from '@sanity/client'
import {spawnSync} from 'node:child_process'
import {columnSectionMembers} from '../../studio/src/schemaTypes/objects/shared/sectionMembers.ts'

// node --import tsx work/cms-demos/create-pages.mjs [--publish | --regenerate | --verify]
// Prepare first. --publish creates; --regenerate replaces only these two demo pages
// and any existing drafts. Both write modes validate against the current Studio schema.
const demoIds = ['page-demo-stay-and-dine', 'page-demo-around-the-table']
const outputDirectory = 'work/cms-demos'

async function validatePages() {
  const result = spawnSync('npm', ['exec', '--', 'sanity', 'documents', 'validate',
    '--file', '../work/cms-demos/pages.ndjson', '--yes', '--format', 'ndjson'], {
    cwd: 'studio', encoding: 'utf8', maxBuffer: 4 * 1024 * 1024,
  })
  if (result.status !== 0) throw new Error('Sanity document validation failed. No pages were written.')
  const findings = result.stdout.trim().split('\n').filter(Boolean).map((line) => JSON.parse(line))
  await fs.writeFile(`${outputDirectory}/validation.json`, JSON.stringify(findings, null, 2) + '\n')
  if (findings.some((finding) => finding.markers?.length)) {
    console.log(JSON.stringify(findings))
    throw new Error('Generated pages have schema findings. No pages were written.')
  }
  console.log('Both generated pages passed Studio document validation without warnings.')
}

async function verifyPages(client, expected) {
  const ids = expected.flatMap(({_id}) => [_id, `drafts.${_id}`])
  const current = await client.getDocuments(ids)
  for (const [index, actual] of current.entries()) {
    if (!actual && ids[index].startsWith('drafts.')) continue
    if (!actual) throw new Error(`Missing demo page: ${ids[index]}`)
    const {_createdAt, _updatedAt, _rev, _system, ...content} = actual
    const page = expected.find(({_id}) => _id === actual._id.replace(/^drafts\./, ''))
    if (!isDeepStrictEqual({...page, _id: actual._id}, content)) {
      throw new Error(`Saved content differs from the prepared page: ${actual._id}`)
    }
  }
  console.log('Verified published pages and any drafts match the generated content exactly.')
}
function getClient() {
  process.loadEnvFile('studio/.env.local')
  process.loadEnvFile('site/.env.local')
  if (process.env.SANITY_STUDIO_DATASET !== 'development') throw new Error('Demo creation is limited to the development dataset.')
  return createClient({projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: 'development', token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_AUTH_TOKEN,
    apiVersion: '2026-07-01', useCdn: false, perspective: 'raw', maxRetries: 0})
}

async function main() {
  if (process.argv.includes('--verify')) {
    const expected = JSON.parse(await fs.readFile('work/cms-demos/pages.json', 'utf8'))
    await verifyPages(getClient(), expected)
    return
  }
  // Canonical content retains the authored crops, artwork, and closing image blocks.
  const pages = JSON.parse(await fs.readFile('work/cms-demos/source-pages.json', 'utf8'))
  const columnTypes = new Set(columnSectionMembers.map(({type}) => type))
  for (const page of pages) {
    for (const row of page.sections) {
      for (const column of row.columns || []) {
        for (const block of column.content || []) {
          if (!columnTypes.has(block._type)) throw new Error(`Unsupported column block: ${block._type}`)
          if (['contentWidth', 'imageWidth', 'blockAlign'].some((field) => field in block)) {
            throw new Error(`Hidden column controls found on ${block._key}`)
          }
        }
      }
    }
  }
  await fs.writeFile('work/cms-demos/pages.json', JSON.stringify(pages, null, 2) + '\n')
  await fs.writeFile('work/cms-demos/pages.ndjson', pages.map((doc) => JSON.stringify(doc)).join('\n') + '\n')
  console.log(JSON.stringify(pages.map((doc) => ({id: doc._id, path: `/${doc.slug.current}`, sections: doc.sections.length, noIndex: doc.seo.noIndex}))))
  const regenerate = process.argv.includes('--regenerate')
  if (!process.argv.includes('--publish') && !regenerate && !process.argv.includes('--validate')) return

  await validatePages()
  if (process.argv.includes('--validate')) return

  const client = getClient()
  if (pages.length !== demoIds.length || pages.some(({_id}) => !demoIds.includes(_id))) throw new Error('Unexpected demo document IDs.')
  const existing = await client.fetch(`*[_id in $ids || (_type == "page" && coalesce(section, "root") == "root" && slug.current in $slugs)]{_id,_type}`, {
    ids: pages.flatMap(({_id}) => [_id, `drafts.${_id}`]), slugs: pages.map(({slug}) => slug.current),
  })
  if (existing.some((doc) => doc._type !== 'page' || !demoIds.includes(doc._id.replace(/^drafts\./, '')))) {
    throw new Error('A demo URL or ID is owned by another document; refusing to overwrite it.')
  }
  if (existing.length && !regenerate) throw new Error('Demo pages already exist; use --regenerate to replace them.')
  let transaction = client.transaction()
  const documentIds = []
  for (const page of pages) {
    transaction = regenerate ? transaction.createOrReplace(page) : transaction.create(page)
    documentIds.push(page._id)
    const draftId = `drafts.${page._id}`
    if (regenerate && existing.some(({_id}) => _id === draftId)) {
      transaction = transaction.createOrReplace({...page, _id: draftId})
      documentIds.push(draftId)
    }
  }
  const result = await transaction.commit()
  await fs.writeFile('work/cms-demos/creation-result.json', JSON.stringify({transactionId: result.transactionId, dataset: 'development', documentIds}, null, 2) + '\n')
  await verifyPages(client, pages)
  console.log(`${regenerate ? 'Regenerated' : 'Created'} both pages in the development dataset.`)
}

main().catch((error) => { console.error(`Demo creation failed: ${error.message}`); process.exitCode = 1 })
