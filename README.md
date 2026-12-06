<p align="center">
  <img src="icon.png" alt="Navidrome Logo" width="21%" />
</p>

# Navidrome on StartOS

> Everything not listed in this document should behave the same as upstream
> Navidrome. If a feature, setting, or behavior is not mentioned here, the
> upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[Navidrome](https://github.com/navidrome/navidrome) is a self-hosted music streaming server with a web player and a Subsonic-compatible API. The one structural difference on StartOS is that Navidrome never owns the music library: `/music` is assembled from read-only mounts of another installed service's data or of a StartOS shared volume.

- **Upstream repo:** <https://github.com/navidrome/navidrome>
- **Wrapper repo:** <https://github.com/Start9-Community/navidrome-startos>

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The upstream image, unmodified, running its own entrypoint.

| Property      | Value                                        |
| ------------- | -------------------------------------------- |
| Image         | `deluan/navidrome` (unmodified)              |
| Architectures | x86_64, aarch64                              |
| Command       | `sdk.useEntrypoint()` — the Navidrome binary |

| Subcontainer    | Purpose                                         |
| --------------- | ----------------------------------------------- |
| `navidrome-sub` | The `navidrome` daemon — the one to `attach` to |

The image has no bundled init system, so `runAsInit` is not used.

## Volume and Data Layout

One volume for Navidrome's own state, plus a music tree that belongs to somebody else.

| Path                         | Source                                                             | Contents                                                                                            |
| ---------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `/data`                      | `main` volume                                                      | SQLite database, cache, generated `navidrome.toml`, `store.json`                                    |
| `/music`                     | dependency volumes (read-only)                                     | One subfolder per selected source (`/music/nextexplorer`, `/music/filebrowser`, `/music/nextcloud`) |
| `/music/shared-volume/<key>` | the shared volume selected in **Select Music Sources** (read-only) | The chosen folder of that volume, or the whole volume                                               |
| `/mnt/volumes/<volume name>` | every granted shared volume (read-only or read/write, as granted)  | The whole volume                                                                                    |

`/music` is **not** a StartOS volume of this package. Each selected source is mounted scoped to a user-chosen subfolder of that dependency's volume, and Navidrome scans `/music` recursively as one library, so multiple sources appear as sibling folders.

The sources differ in what a subfolder path is relative to, which is the single most common setup mistake:

- **NextExplorer** mounts its `data` volume at `/mnt` in its own container and lists each of its immediate subdirectories under Locations, so the path starts with a location name — `Files/Music` for the default `Files` location.
- **FileBrowser Quantum** mounts its `data` volume 1:1 at `/srv` in its own container, so the path is relative to its storage root directly — `Music`.
- **Nextcloud** mounts its `nextcloud` volume at its **webroot**, not its data folder, so the path must start with `data/`, then the Nextcloud username, then `files/` — `data/admin/files/Music`. A bare `<username>/files/…` path is missing the `data/` prefix; the bind mount then fails with `mount exited with exit status: 32`, because StartOS creates the mount target but never the source.

### Shared volumes

The manifest declares `sharedVolumes: true`. `main.ts` reads the grants with `sdk.getSharedVolumes(effects).const()`, so granting, revoking, renaming a volume or changing its access restarts Navidrome. Each grant is mounted with `tryMountSharedVolume`; an offline volume is skipped and the daemon still starts.

A granted volume reaches Navidrome in two ways:

- **At `/mnt/volumes/<volume name>`, every grant, read-only or read/write as granted.** This is the path every package uses for a volume. Navidrome does not scan it unless an admin adds it as a library under **Settings → Libraries**.
- **At `/music/shared-volume/<key>`, the selected volume and folder, always read-only.** `store.json` records the volume by id (`sharedVolumeId`) and the folder in it (`sharedVolumeSubpath`, null for the whole volume). The mount key is the first 16 hex digits of a SHA-256 hash of the id and normalized folder path; folder-browsing clients show it as the folder name.

Navidrome keys tracks by library id and path relative to the library root. The name of the volume is not part of the mount key, so a rename preserves track paths. A different volume or folder gets a different key rather than reusing track paths for unrelated files.

A library added by hand at `/mnt/volumes/<old name>` follows the name. Change its path under **Settings → Libraries** after a rename, before reusing the old volume name. Updating the root of the existing library preserves its id and relative track paths.

Navidrome never writes to a library folder itself: uploaded artist and playlist images go to `/data`. A read/write grant matters only to a Navidrome plugin that an admin has given library filesystem write access, and only for a library under `/mnt/volumes`.

## File Models

One model, `store.json`, holding StartOS-side state only. Navidrome's own `navidrome.toml` is generated by the application and this package neither reads nor writes it — every setting this package controls is delivered as an environment variable instead.

| Model        | File               | Seeded by                         | Rewritten by                                              |
| ------------ | ------------------ | --------------------------------- | --------------------------------------------------------- |
| `store.json` | `/data/store.json` | `.catch()` defaults on first read | **Select Music Sources** and **Configure Navidrome** only |

Nothing re-asserts a key behind the user's back: the two actions are the only writers, and `main.ts` reads the model reactively, so a save restarts the daemon with the new values. A hand edit of `store.json` survives and takes effect for the same reason — but there is no reason to make one, since both actions cover every field.

The environment variables built from it are consumed by Navidrome **only at launch**, so they are not a live configuration surface. `ND_MUSICFOLDER`, `ND_RECENTLYADDEDBY`, `ND_JELLYFIN_ENABLED` and `ND_LOGLEVEL` are always set; `ND_SCANNER_SCHEDULE`, `ND_SESSIONTIMEOUT` and `ND_SMARTPLAYLISTREFRESHDELAY` are set only when their field is non-blank, and `ND_LISTENBRAINZ_ENABLED`/`ND_LISTENBRAINZ_BASEURL` only when scrobbling is on _and_ Multi-Scrobbler's bridge address resolves. An unresolvable dependency drops both variables rather than substituting an address, so Navidrome falls back to its own defaults instead of pointing at a dead endpoint.

## Dependencies

Four, all optional, defined in `startos/dependencies.ts`. Each is enabled only while the setting that uses it is on; a disabled one places no requirement on the service.

| Dependency        | Kind      | Version range               | Enabled when                          | Mount                                              |
| ----------------- | --------- | --------------------------- | ------------------------------------- | -------------------------------------------------- |
| `nextexplorer`    | `exists`  | `>=2.2.7:0`                 | selected in **Select Music Sources**  | `data` volume → `/music/nextexplorer`, read-only   |
| `filebrowser`     | `exists`  | `>=#quantum:2.0.2-stable:3` | selected in **Select Music Sources**  | `data` volume → `/music/filebrowser`, read-only    |
| `nextcloud`       | `exists`  | `>=33.0.6:1`                | selected in **Select Music Sources**  | `nextcloud` volume → `/music/nextcloud`, read-only |
| `multi-scrobbler` | `running` | `>=0.14.2:0`                | **Scrobble to Multi-Scrobbler** is on | none — resolved by bridge address                  |

The music sources are `exists` rather than `running` because a bind mount reads the volume off disk and never talks to the service. Multi-Scrobbler is `running` with its own health check, because Navidrome submits scrobbles to it over HTTP.

At least one music source or a granted shared volume must be selected before the daemon will start.

## Network Access and Interfaces

Two interfaces on one port — Navidrome serves its Subsonic API alongside the player — plus a third when the Jellyfin API setting is on.

| Interface     | Id         | Type | Port | Purpose                                                                         |
| ------------- | ---------- | ---- | ---- | ------------------------------------------------------------------------------- |
| Web Interface | `ui`       | ui   | 4533 | Browser access to the Navidrome player                                          |
| Subsonic API  | `api`      | api  | 4533 | URL to paste into Subsonic-compatible client apps                               |
| Jellyfin API  | `jellyfin` | api  | 4533 | `/jellyfin` path; only exported when **Jellyfin API (experimental)** is enabled |

All are exported from the same `ui` MultiHost origin. They are split into two interfaces so a user can copy a dedicated URL into a client app without it also being the one they bookmark for the browser.

**Client note:** Symfonium's Jellyfin sync currently reports "0 tracks" and never completes against this endpoint — reported upstream (`navidrome/navidrome`). Upstream lists Finamp, Feishin, and Jellify as tested clients for this API; we haven't independently verified those.

## Installation and First-Run Flow

Setup order is the one thing this package constrains, and it runs in the opposite direction from most: the library has to exist before Navidrome will start.

A `critical` task holds the service until **Select Music Sources** names at least one installed source and a subfolder within it, or a granted shared volume. Only then can the daemon start — `main.ts` throws if `store.json` still has no source, since `/music` would be empty. A selected shared volume that is offline still counts; one whose grant was revoked does not.

Navidrome's own first-run signup screen is used unchanged. This package generates and stores **no** credential; the admin account is created by the user on first visit to the web interface.

## Actions

Three, all user-facing. What follows is what the OS metadata cannot carry.

### Select Music Sources

Run it at install, and again whenever the library moves or a source is added. It rewrites `store.json` and restarts the daemon; nothing on disk is touched. Idempotent and safe to repeat.

Before saving, the handler mounts each selected subfolder into a throwaway subcontainer to confirm it exists — a nonexistent path fails the bind mount outright. That turns a typo into an immediate validation error rather than a daemon that starts and then dies. The cost is one short-lived container per selected source, a second or two. A shared volume that is offline cannot be checked; its folder is accepted unchecked.

The **Shared Volume** field lists only the volumes granted to Navidrome, by name, and stores the chosen one's id. With nothing granted, the choice is disabled with a message saying where to grant one. If a grant was revoked, the picker leaves the volume blank rather than substituting another grant. The dependency sources may be left empty when a shared volume is chosen.

### Configure Navidrome

Deliberately limited to settings with **no equivalent in Navidrome's own admin UI**; themes, transcoding, users, and playlists all stay upstream-managed. Saving restarts the daemon, so a change costs an interruption of a few seconds. Idempotent.

**Smart Playlist Refresh Delay** sets the global window during which a smart playlist is served from its last evaluation instead of being rebuilt; Navidrome also reports it to Subsonic clients as the playlist's `validUntil`. Upstream's 5s default makes a `random`-sorted smart playlist reshuffle on nearly every client sync, which offline-caching clients such as Symfonium turn into constant re-downloads. A per-playlist `refreshDelay` in the playlist's rules overrides it. The field accepts only `s`/`m`/`h` units: `0s` does not disable refreshing but re-evaluates on every access.

Enabling **Scrobble to Multi-Scrobbler** is not sufficient on its own — a matching token must be entered by hand in both applications' own UIs, as `instructions.md` describes. Symptom of skipping it: scrobbles are submitted and silently rejected.

Multi-Scrobbler's own admin login (its package since 0.21.1:0) doesn't cover the ListenBrainz `/1/` endpoint, so it has no effect here. Before 0.21.1:0 its package had a **Set Web UI Password** gate instead, and scrobbling fails while it is on: StartOS enforces that gate on the bridge address too, and Navidrome's ListenBrainz client sends its own `Authorization: Token` header, so every submission gets `401`. The dependency's version range still admits those releases.

### Import Existing Database

For migrating from another Navidrome instance instead of rescanning. Runs only while stopped, since it replaces the SQLite file underneath the daemon, and it is **destructive on the current database with no undo**. Repeating it simply replaces the database again.

StartOS uploads each file to a distinct `/data/navidrome.db.import-<uuid>` path before the handler runs (no size limit), keeping concurrent forms' uploads isolated; one left behind by an abandoned import is deleted the next time Navidrome starts. The handler checks the SQLite header — deleting the staged file and failing if it doesn't match — then renames it over `/data/navidrome.db` and deletes any stale `navidrome.db-wal` / `navidrome.db-shm`, so SQLite cannot replay a WAL log belonging to the previous database. Upload time scales with the file; a large library's database runs to hundreds of megabytes.

Imported tracks match directly when the library and relative track paths match the original. For the package-managed shared volume source that includes the mount key: selecting a restored volume with a new id yields different track paths, even with the original folder name.

## Tasks

The task targets the same action at either severity. Init reevaluates it when the music selection or grants change.

| Task                                                                              | Severity    | Raised when                                                       | Cleared by                                             |
| --------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------- | ------------------------------------------------------ |
| "Select where your music library is stored"                                       | `critical`  | no `mediaSources` and no granted selected shared volume           | saving a valid source or restoring the selected volume's grant |
| "Navidrome no longer has access to the shared volume selected as a music source…" | `important` | other sources remain, but the selected volume's grant was revoked | granting the volume again, or **Select Music Sources** |

The `critical` task suspends the ordinary Start/Stop controls until Navidrome has a selected source again.

## Health Checks

| Check            | Displayed        | Method                                                                                                                                                 |
| ---------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `navidrome`      | "Web Interface"  | Port 4533 is listening                                                                                                                                 |
| `shared-volumes` | "Shared Volumes" | While any grant exists, names the mounted and unavailable volumes. A missing selected folder is reported separately from its volume's mount. |

The Web Interface check is a port check, not an HTTP check, so it reports ready as soon as Navidrome binds — before the first library scan finishes. A green check with an empty library is therefore normal on a fresh install; watch the Logs tab for scan progress. A Web Interface check that never goes green means Navidrome never bound its port. If Shared Volumes reports a missing music folder on a mounted volume, correct the folder in **Select Music Sources** or restore it and restart Navidrome. Other sources stay mounted.

## Backups and Restore

The `main` volume is copied wholesale — `sdk.Backups.ofVolumes('main')`. That captures the database, the cache, and `store.json`, so the media-source selection and every setting survive a restore.

The music library is **not** backed up, because it is not this package's data. Restoring Navidrome onto a server whose NextExplorer, FileBrowser Quantum or Nextcloud has not also been restored gives you a database full of tracks whose files are missing; restore the source service first. A shared volume is not part of Navidrome's backup either: back it up as its own item in a StartOS backup. A restored volume is a new copy with a new id and no grants, so grant it to Navidrome again and select it in **Select Music Sources**. No custom `restoreInit` logic runs beyond the SDK default.

## Limitations and Differences

1. **The library must live in NextExplorer, FileBrowser Quantum, Nextcloud or a StartOS shared volume.** A StartOS package cannot mount an arbitrary host path, so there is no way to point Navidrome at anything else. Only one shared volume can be a music source in the default library; other granted volumes are added as libraries in Navidrome itself.
2. **`/music` is read-only, a shared volume included**, so Navidrome cannot write embedded tags, rename files, or fix permissions — matching upstream's own read-only-mount recommendation. Manage the files from the source service.
3. **Navidrome's multi-library feature is not configured here.** Sources chosen in **Select Music Sources** appear under the default library. Additional libraries can still be added from Navidrome's own Settings → Libraries, for example at `/mnt/volumes/<volume name>`.

---

## Quick Reference for AI Consumers

```yaml
package_id: navidrome
image: deluan/navidrome (unmodified)
architectures:
  - x86_64
  - aarch64
subcontainers:
  - navidrome-sub # the only container
volumes:
  main: /data # /music is dependency-mounted, not a volume of this package
shared_volumes:
  - /mnt/volumes/<name> # every grant, read-only or read/write as granted
  - /music/shared-volume/<key> # the selected volume and folder, read-only
file_models:
  - /data/store.json
startos_managed_env_vars:
  - ND_MUSICFOLDER
  - ND_LISTENBRAINZ_ENABLED
  - ND_LISTENBRAINZ_BASEURL
  - ND_RECENTLYADDEDBY
  - ND_JELLYFIN_ENABLED
  - ND_LOGLEVEL
  - ND_SCANNER_SCHEDULE
  - ND_SESSIONTIMEOUT
  - ND_SMARTPLAYLISTREFRESHDELAY
dependencies:
  - nextexplorer # optional, exists, >=2.2.7:0
  - filebrowser # optional, exists, >=#quantum:2.0.2-stable:3
  - nextcloud # optional, exists, >=33.0.6:1
  - multi-scrobbler # optional, running, >=0.14.2:0
interfaces:
  ui: { type: ui, port: 4533 }
  api: { type: api, port: 4533 }
  jellyfin: { type: api, port: 4533 } # only when the Jellyfin API setting is on
actions:
  - media-sources
  - settings
  - import-database
tasks:
  - { action: media-sources, severity: critical }
  - { action: media-sources, severity: important } # selected shared volume revoked
health_checks:
  - navidrome # displayed "Web Interface"
  - shared-volumes # only while a volume is granted
```
