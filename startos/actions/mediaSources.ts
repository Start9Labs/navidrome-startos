import { T } from '@start9labs/start-sdk'
import { manifest as filebrowserManifest } from 'filebrowser-quantum-startos/startos/manifest'
import { manifest as nextcloudManifest } from 'nextcloud-startos/startos/manifest'
import { manifest as nextexplorerManifest } from 'nextexplorer-startos/startos/manifest'
import { store } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

const { InputSpec, Value, Variants } = sdk

export const inputSpec = InputSpec.of({
  mediaSources: Value.multiselect({
    name: i18n('Music Sources'),
    description: i18n(
      "Where your music library is stored. Pick one or more, or a shared volume below; each is mounted read-only and appears as its own folder in Navidrome's library.\n- NextExplorer: a folder in one of NextExplorer's locations\n- FileBrowser Quantum: a folder in FileBrowser Quantum's storage\n- Nextcloud: a folder in a Nextcloud user's files",
    ),
    values: {
      nextexplorer: i18n('NextExplorer'),
      filebrowser: i18n('FileBrowser Quantum'),
      nextcloud: i18n('Nextcloud'),
    },
    default: [],
    minLength: null,
  }),
  nextexplorerSubpath: Value.text({
    name: i18n('NextExplorer Subfolder'),
    description: i18n(
      'Path within NextExplorer\'s storage to scan for music, starting with one of its locations (e.g. "Files/Music"). Required when NextExplorer is selected above.',
    ),
    required: false,
    default: null,
    placeholder: 'Files/Music',
  }),
  filebrowserSubpath: Value.text({
    name: i18n('FileBrowser Quantum Subfolder'),
    description: i18n(
      'Path within FileBrowser Quantum\'s storage to scan for music, relative to its root (e.g. "Music"). Required when FileBrowser Quantum is selected above.',
    ),
    required: false,
    default: null,
    placeholder: 'Music',
  }),
  nextcloudSubpath: Value.text({
    name: i18n('Nextcloud Subfolder'),
    description: i18n(
      'Path to scan for music, relative to the Nextcloud volume root — which is Nextcloud\'s webroot, so this must start with "data/" followed by your username and "files/" (e.g. "data/admin/files/Music"). Required when Nextcloud is selected above.',
    ),
    required: false,
    default: null,
    placeholder: 'data/admin/files/Music',
  }),
  sharedVolume: Value.union({
    name: i18n('Shared Volume'),
    description: i18n(
      "A StartOS shared volume to read music from. The chosen folder is mounted read-only and appears as the shared-volume folder in Navidrome's library. Only volumes Navidrome has access to can be chosen; give it access under Shared Volumes in StartOS.",
    ),
    default: 'none',
    variants: Variants.of({
      none: {
        name: i18n('None'),
        spec: InputSpec.of({}),
      },
      volume: {
        name: i18n('Shared volume'),
        spec: InputSpec.of({
          volume: Value.dynamicSelect(async ({ effects }) => {
            const grants = await sdk.getSharedVolumes(effects).once()
            const current = await store.read((s) => s.sharedVolumeId).once()
            return {
              name: i18n('Volume'),
              default:
                (grants.find((v) => v.id === current) ?? grants[0])?.id ?? null,
              values: Object.fromEntries(grants.map((v) => [v.id, v.name])),
              disabled: grants.length
                ? false
                : i18n(
                    'Navidrome has no access to a shared volume yet. Give it access under Shared Volumes in StartOS, then run this action again.',
                  ),
            }
          }),
          subfolder: Value.text({
            name: i18n('Shared Volume Subfolder'),
            description: i18n(
              'Folder on the shared volume to scan for music, relative to its root (e.g. "music"). Leave blank to scan the whole volume.',
            ),
            required: false,
            default: null,
            placeholder: 'music',
          }),
        }),
      },
    }),
  }),
})

export const mediaSources = sdk.Action.withInput(
  'media-sources',

  async ({ effects }) => ({
    name: i18n('Select Music Sources'),
    description: i18n(
      'Service(s) or shared volume Navidrome uses to access your music library',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  inputSpec,

  async ({ effects }) => {
    const current = await store.read().const(effects)
    const sharedVolumeValue = {
      subfolder: current?.sharedVolumeSubpath ?? null,
    }
    return {
      mediaSources: current?.mediaSources || [],
      nextexplorerSubpath: current?.nextexplorerSubpath || null,
      filebrowserSubpath: current?.filebrowserSubpath || null,
      nextcloudSubpath: current?.nextcloudSubpath || null,
      // The volume itself is left to the select's default, which knows what is granted.
      sharedVolume: current?.sharedVolumeId
        ? { selection: 'volume' as const, value: sharedVolumeValue }
        : {
            selection: 'none' as const,
            value: {},
            other: { volume: sharedVolumeValue },
          },
    }
  },

  async ({ effects, input }) => {
    const nextexplorerSubpath = input.nextexplorerSubpath?.trim() || null
    const filebrowserSubpath = input.filebrowserSubpath?.trim() || null
    const nextcloudSubpath = input.nextcloudSubpath?.trim() || null
    const sharedVolume =
      input.sharedVolume.selection === 'volume'
        ? input.sharedVolume.value
        : null
    const sharedVolumeSubpath = sharedVolume?.subfolder?.trim() || null
    const grant = sharedVolume
      ? (await sdk.getSharedVolumes(effects).once()).find(
          (v) => v.id === sharedVolume.volume,
        )
      : null

    if (sharedVolume && !grant) {
      throw new Error(
        i18n(
          'Navidrome has no access to that shared volume. Give it access under Shared Volumes in StartOS, then run this action again.',
        ),
      )
    }
    if (!input.mediaSources.length && !grant) {
      throw new Error(
        i18n('Select at least one music source, or a shared volume.'),
      )
    }

    if (input.mediaSources.includes('nextexplorer') && !nextexplorerSubpath) {
      throw new Error(
        i18n(
          'A NextExplorer subfolder is required when NextExplorer is selected as a music source.',
        ),
      )
    }
    if (input.mediaSources.includes('filebrowser') && !filebrowserSubpath) {
      throw new Error(
        i18n(
          'A FileBrowser Quantum subfolder is required when FileBrowser Quantum is selected as a music source.',
        ),
      )
    }
    if (input.mediaSources.includes('nextcloud') && !nextcloudSubpath) {
      throw new Error(
        i18n(
          'A Nextcloud subfolder is required when Nextcloud is selected as a music source.',
        ),
      )
    }

    if (input.mediaSources.includes('nextexplorer')) {
      await checkSubpathExists(effects, {
        label: i18n('NextExplorer'),
        subpath: nextexplorerSubpath!,
        mount: sdk.Mounts.of().mountDependency<typeof nextexplorerManifest>({
          dependencyId: 'nextexplorer',
          volumeId: 'data',
          subpath: nextexplorerSubpath!,
          mountpoint: '/check',
          readonly: true,
        }),
      })
    }
    if (input.mediaSources.includes('filebrowser')) {
      await checkSubpathExists(effects, {
        label: i18n('FileBrowser Quantum'),
        subpath: filebrowserSubpath!,
        mount: sdk.Mounts.of().mountDependency<typeof filebrowserManifest>({
          dependencyId: 'filebrowser',
          volumeId: 'data',
          subpath: filebrowserSubpath!,
          mountpoint: '/check',
          readonly: true,
        }),
      })
    }
    if (input.mediaSources.includes('nextcloud')) {
      await checkSubpathExists(effects, {
        label: i18n('Nextcloud'),
        subpath: nextcloudSubpath!,
        mount: sdk.Mounts.of().mountDependency<typeof nextcloudManifest>({
          dependencyId: 'nextcloud',
          volumeId: 'nextcloud',
          subpath: nextcloudSubpath!,
          mountpoint: '/check',
          readonly: true,
        }),
      })
    }

    if (grant && sharedVolumeSubpath) {
      await checkSharedVolumeSubpathExists(effects, grant, sharedVolumeSubpath)
    }

    await store.merge(effects, {
      mediaSources: input.mediaSources,
      nextexplorerSubpath,
      filebrowserSubpath,
      nextcloudSubpath,
      sharedVolumeId: grant?.id ?? null,
      sharedVolumeSubpath,
    })
  },
)

// Bind-mounting a nonexistent subpath fails outright — the OS creates the mount
// target, never the source — which makes a throwaway mount an existence check.
async function checkSubpathExists(
  effects: T.Effects,
  {
    label,
    subpath,
    mount,
  }: {
    label: string
    subpath: string
    mount: ReturnType<typeof sdk.Mounts.of>
  },
) {
  try {
    await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'navidrome' },
      mount,
      'check-subpath',
      async () => {},
    )
  } catch {
    throw subpathNotFound(label, subpath)
  }
}

// An offline volume cannot be checked and is accepted; the Shared Volumes
// health check reports it.
async function checkSharedVolumeSubpathExists(
  effects: T.Effects,
  grant: T.GrantedSharedVolume,
  subpath: string,
) {
  try {
    await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'navidrome' },
      null,
      'check-subpath',
      (sub) =>
        sub.tryMountSharedVolume({
          id: grant.id,
          mountpoint: '/check',
          subpath,
          readonly: true,
        }),
    )
  } catch {
    throw subpathNotFound(grant.name, subpath)
  }
}

function subpathNotFound(label: string, subpath: string) {
  return new Error(
    i18n(
      'Could not find "${subpath}" in ${label}. Check the path and that it\'s installed, then try again.',
      { label, subpath },
    ),
  )
}
