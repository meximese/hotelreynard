import {getCliClient} from 'sanity/cli'
import scaffold from '../src/seed/siteScaffold.json' with {type: 'json'}

const client = getCliClient({apiVersion: '2026-07-01', useCdn: false, perspective: 'raw'})
const {projectId, dataset} = client.config()
if (projectId !== 'crk7lj2q' || dataset !== 'development') {
  throw new Error('The site scaffold is only for Hotel Reynard development.')
}

const {assets, documents} = scaffold
const available = await client.fetch(
  `*[_id in $assets && _type in ["sanity.imageAsset", "sanity.fileAsset"]
    && !("DELETE" in coalesce(opt.media.tags[]->name.current, []))]._id`,
  {assets},
)
const unavailable = assets.filter((id) => !available.includes(id))
if (unavailable.length) {
  throw new Error(`Missing or DELETE-tagged development media: ${unavailable.join(', ')}`)
}

const ids = new Set([...assets, ...documents.map((doc) => doc._id)])
function checkReferences(value) {
  if (!value || typeof value !== 'object') return
  if (value._sanityAsset || (value._ref && !ids.has(value._ref))) {
    throw new Error(`Unexpected scaffold reference: ${value._sanityAsset || value._ref}`)
  }
  Object.values(value).forEach(checkReferences)
}
checkReferences(documents)

const transaction = client.transaction()
for (const doc of documents) {
  if (doc._type.startsWith('sanity.') || doc._type.startsWith('system.')) {
    throw new Error(`Unexpected scaffold document type: ${doc._type}`)
  }
  transaction.createOrReplace(doc)
}
await transaction.commit({visibility: 'sync'})
console.log(`Imported ${documents.length} documents into ${projectId}/${dataset}.`)
