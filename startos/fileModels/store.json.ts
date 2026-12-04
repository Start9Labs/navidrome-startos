import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  mediaSources: z
    .array(z.enum(['nextexplorer', 'filebrowser', 'nextcloud']))
    .catch([]),
  nextexplorerSubpath: z.string().nullable().catch(null),
  filebrowserSubpath: z.string().nullable().catch(null),
  nextcloudSubpath: z.string().nullable().catch(null),
  // A shared volume's stable id; its name can change.
  sharedVolumeId: z.string().nullable().catch(null),
  sharedVolumeSubpath: z.string().nullable().catch(null),
  scrobbleToMultiScrobbler: z.boolean().catch(false),
  recentlyAddedByModTime: z.boolean().catch(false),
  scannerSchedule: z.string().nullable().catch(null),
  logLevel: z.enum(['error', 'warn', 'info', 'debug', 'trace']).catch('info'),
  sessionTimeout: z.string().nullable().catch(null),
  smartPlaylistRefreshDelay: z.string().nullable().catch(null),
  jellyfinEnabled: z.boolean().catch(false),
})

export const store = FileHelper.json(
  {
    base: sdk.volumes.main,
    subpath: 'store.json',
  },
  shape,
)

export type StoreType = z.infer<typeof shape>
