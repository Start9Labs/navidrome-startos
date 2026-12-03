import { mediaSources } from '../actions/mediaSources'
import { store } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { hasMusicSource, sharedVolumeRevoked } from '../utils'

export const taskSelectMediaSources = sdk.setupOnInit(async (effects) => {
  const grants = await sdk.getSharedVolumes(effects).const()
  const current = await store.read().const(effects)
  if (!hasMusicSource(current, grants)) {
    await sdk.action.createOwnTask(effects, mediaSources, 'critical', {
      reason: i18n('Select where your music library is stored'),
    })
  } else if (sharedVolumeRevoked(current, grants)) {
    await sdk.action.createOwnTask(effects, mediaSources, 'important', {
      reason: i18n(
        'Navidrome no longer has access to the shared volume selected as a music source. Give it access again under Shared Volumes in StartOS, or select another source.',
      ),
    })
  } else {
    await sdk.action.clearTask(effects, `${sdk.manifest.id}:${mediaSources.id}`)
  }
})
