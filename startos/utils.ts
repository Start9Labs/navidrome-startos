import type { T } from '@start9labs/start-sdk'
import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import { posix } from 'node:path'
import type { StoreType } from './fileModels/store.json'

// Navidrome's web/API port — fixed by the upstream image (ND_PORT default), not user-configurable.
export const uiPort = 4533

// Read by dependent packages resolving our bridge address — don't rename without
// checking who imports it.
export const uiHostId = 'ui'

export const goDurationPattern = '^([0-9]+(s|m|h))+$'

// Go's time.ParseDuration overflows past math.MaxInt64 nanoseconds, i.e. 2562047h47m16s
// (9223372036 whole seconds). Keep the error message in settings.ts in step.
const MAX_GO_DURATION_SECONDS = 9223372036n

export function isValidGoDuration(value: string): boolean {
  if (!new RegExp(goDurationPattern).test(value)) return false

  const secondsPerUnit = { s: 1n, m: 60n, h: 3600n }
  let seconds = 0n
  for (const [, amount, unit] of value.matchAll(/([0-9]+)(s|m|h)/g)) {
    seconds +=
      BigInt(amount) * secondsPerUnit[unit as keyof typeof secondsPerUnit]
    if (seconds > MAX_GO_DURATION_SECONDS) return false
  }
  return true
}

// Every granted shared volume is mounted here under its name, as in the other
// packages that use the volume. A rename moves it.
export const sharedVolumePath = (name: string) => `/mnt/volumes/${name}`

function sharedVolumeFolder(subpath: string | null): string {
  return posix.normalize(`/${subpath ?? ''}`).replace(/\/$/, '')
}

// Navidrome track paths distinguish sources and survive volume renames.
export function sharedVolumeMusicPath(
  id: string,
  subpath: string | null,
): string {
  const source = JSON.stringify([id, sharedVolumeFolder(subpath)])
  const key = createHash('sha256').update(source).digest('hex').slice(0, 16)
  return `/music/shared-volume/${key}`
}

export async function isMissingSharedVolumeFolder(
  root: string,
  subpath: string,
): Promise<boolean> {
  try {
    const folder = await fs.stat(posix.join(root, sharedVolumeFolder(subpath)))
    return !folder.isDirectory()
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code
    if (code === 'ENOENT' || code === 'ENOTDIR') return true
    throw error
  }
}

export function selectedSharedVolume(
  id: string | null | undefined,
  grants: readonly T.GrantedSharedVolume[],
): T.GrantedSharedVolume | null {
  return grants.find((v) => v.id === id) ?? null
}

/** An offline selected volume counts. */
export function hasMusicSource(
  sources: StoreType['mediaSources'] | undefined,
  volume: T.GrantedSharedVolume | null,
): boolean {
  return !!sources?.length || !!volume
}
