import {createStudioConfig} from './src/config'
import {studioDataset, studioProjectId, studioSitePreviewUrl} from './src/env'

export default createStudioConfig({
  projectId: studioProjectId,
  dataset: studioDataset,
  previewUrl: studioSitePreviewUrl,
})
