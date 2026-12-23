# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Keep every `/music` mount read-only.** It is another service's data, scoped to a user-chosen subfolder. A shared volume under `/mnt/volumes` follows its grant instead.
- **Preserve `sharedVolumeMusicPath` for the same volume id and folder.** Changing it disconnects existing track paths; reusing it for a different source can transfer track history. Never change `sharedVolumePath`: other packages mount each volume at the same path.
