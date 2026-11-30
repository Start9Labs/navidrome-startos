import { store } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { goDurationPattern, isValidGoDuration } from '../utils'

const { InputSpec, Value } = sdk

// A `patterns` entry only constrains the form: an action invoked over the API
// reaches the handler unvalidated, and either of these values rejected by
// Navidrome's own config parser crash-loops the daemon on the next start.
const CRON_5_FIELD =
  '^(?:\\*|[0-9]+(?:-[0-9]+)?)(?:/[0-9]+)?(?:,(?:\\*|[0-9]+(?:-[0-9]+)?)(?:/[0-9]+)?)*(?:\\s+(?:\\*|[0-9]+(?:-[0-9]+)?)(?:/[0-9]+)?(?:,(?:\\*|[0-9]+(?:-[0-9]+)?)(?:/[0-9]+)?)*){4}$'

export const inputSpec = InputSpec.of({
  scrobbleToMultiScrobbler: Value.toggle({
    name: i18n('Scrobble to Multi-Scrobbler'),
    description: i18n(
      "Point Navidrome's ListenBrainz integration at the Multi-Scrobbler dependency's bridge address, so every play is scrobbled there. Requires Multi-Scrobbler to be installed.",
    ),
    default: false,
  }),
  recentlyAddedByModTime: Value.toggle({
    name: i18n('Sort "Recently Added" by File Modification Time'),
    description: i18n(
      'By default, Navidrome\'s "Recently Added" sorts by when a track was imported into the database. Enable this to sort by the file\'s modification time on disk instead — useful if you\'re importing an existing library and want "recently added" to reflect when the files themselves were added, not when Navidrome scanned them. Sets ND_RECENTLYADDEDBY.',
    ),
    default: false,
  }),
  scannerSchedule: Value.text({
    name: i18n('Scanner Schedule'),
    description: i18n(
      'Standard 5-field cron expression for automatic library rescans: minute(0-59) hour(0-23) day-of-month(1-31) month(1-12) day-of-week(0-6, Sun=0), each either a number or *. E.g. "*/2 * * * *" for every 2 minutes, or "0 */6 * * *" for every 6 hours. Leave blank to disable scheduled scans. Sets ND_SCANNER_SCHEDULE.',
    ),
    default: null,
    required: false,
    placeholder: '0 */6 * * *',
    patterns: [
      {
        regex: CRON_5_FIELD,
        description: i18n(
          'Must be 5 space-separated cron fields (minute hour day month weekday), each a number, *, or a */step, e.g. "*/2 * * * *".',
        ),
      },
    ],
  }),
  jellyfinEnabled: Value.toggle({
    name: i18n('Jellyfin API (experimental)'),
    description: i18n(
      "Enable Navidrome's Jellyfin API so Jellyfin-compatible music clients can connect. Experimental upstream. Sets ND_JELLYFIN_ENABLED.",
    ),
    default: false,
  }),
  logLevel: Value.select({
    name: i18n('Log Level'),
    description: i18n(
      "How much Navidrome writes to the service's Logs tab. Sets ND_LOGLEVEL.\n- Error: errors only\n- Warn: errors and warnings\n- Info: also routine messages; Navidrome's default\n- Debug: detailed messages, for troubleshooting a specific problem\n- Trace: even more detail than Debug",
    ),
    default: 'info',
    values: {
      error: i18n('Error'),
      warn: i18n('Warn'),
      info: i18n('Info'),
      debug: i18n('Debug'),
      trace: i18n('Trace'),
    },
  }),
  sessionTimeout: Value.text({
    name: i18n('Session Timeout'),
    description: i18n(
      'How long an idle web UI session stays logged in. Only s (seconds), m (minutes), or h (hours) are accepted, e.g. "45m" or "2h" — other unit names (like "min") will crash Navidrome. Maximum 2562047h47m16s. Leave blank to use Navidrome\'s own default (48h). Sets ND_SESSIONTIMEOUT.',
    ),
    default: null,
    required: false,
    placeholder: '48h',
    patterns: [
      {
        regex: goDurationPattern,
        description: i18n(
          'Must be a number followed by s, m, or h (e.g. "45m", "2h", or "1h30m").',
        ),
      },
    ],
  }),
  smartPlaylistRefreshDelay: Value.text({
    name: i18n('Smart Playlist Refresh Delay'),
    description: i18n(
      'How long a smart playlist keeps its track list before Navidrome re-evaluates it. Raise this (e.g. "24h") so playlists sorted by random stay the same between client syncs instead of reshuffling. Only s (seconds), m (minutes), or h (hours) are accepted. Maximum 2562047h47m16s. Leave blank to use Navidrome\'s own default (5s). Sets ND_SMARTPLAYLISTREFRESHDELAY.',
    ),
    default: null,
    required: false,
    placeholder: '24h',
    patterns: [
      {
        regex: goDurationPattern,
        description: i18n(
          'Must be a number followed by s, m, or h (e.g. "45m", "2h", or "1h30m").',
        ),
      },
    ],
  }),
})

export const settings = sdk.Action.withInput(
  'settings',

  async ({ effects }) => ({
    name: i18n('Configure Navidrome'),
    description: i18n('Scrobbling, library, and logging settings'),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  inputSpec,

  async ({ effects }) => {
    const current = await store.read().const(effects)
    return {
      scrobbleToMultiScrobbler: current?.scrobbleToMultiScrobbler || false,
      recentlyAddedByModTime: current?.recentlyAddedByModTime || false,
      scannerSchedule: current?.scannerSchedule || null,
      jellyfinEnabled: current?.jellyfinEnabled || false,
      logLevel: current?.logLevel || 'info',
      sessionTimeout: current?.sessionTimeout || null,
      smartPlaylistRefreshDelay: current?.smartPlaylistRefreshDelay || null,
    }
  },

  async ({ effects, input }) => {
    const scannerSchedule = input.scannerSchedule?.trim() || null
    const sessionTimeout = input.sessionTimeout?.trim() || null
    const smartPlaylistRefreshDelay =
      input.smartPlaylistRefreshDelay?.trim() || null

    if (scannerSchedule && !new RegExp(CRON_5_FIELD).test(scannerSchedule)) {
      throw new Error(
        i18n(
          'Must be 5 space-separated cron fields (minute hour day month weekday), each a number, *, or a */step, e.g. "*/2 * * * *".',
        ),
      )
    }
    for (const duration of [sessionTimeout, smartPlaylistRefreshDelay]) {
      if (duration && !isValidGoDuration(duration)) {
        throw new Error(
          i18n(
            'Must be a duration using s, m, or h, no greater than 2562047h47m16s.',
          ),
        )
      }
    }

    await store.merge(effects, {
      scrobbleToMultiScrobbler: input.scrobbleToMultiScrobbler,
      recentlyAddedByModTime: input.recentlyAddedByModTime,
      scannerSchedule,
      jellyfinEnabled: input.jellyfinEnabled,
      logLevel: input.logLevel,
      sessionTimeout,
      smartPlaylistRefreshDelay,
    })
  },
)
