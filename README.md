# Top Spin

Static music industry simulator hosted on GitHub Pages. No build step or runtime dependencies.

## V0.9.37 — simulation foundation
The active site is intentionally a bare shell: menu, world management, calendar, time advancement, autosave, icon navigation, empty Charts/Artists/Songs/Albums/Records/Settings pages and existing visual theme. Example chart/catalog data and profiles are removed. No simulation artist or release generation yet. Existing saves remain schema v1, key `topspin:worlds:v1`. Old profile and chart links redirect to parent directories.

## Preserved interface
The entire V0.9.36 source, fixtures, styling and regression suite is frozen on [archive/interface-v0.9.36](https://github.com/dailyicon/TopSpin/tree/archive/interface-v0.9.36), commit `21be1d12b6525d20f3e945529e8e67e9ad50b3a2`. Read [INTERFACE-REFERENCE.md](INTERFACE-REFERENCE.md) before restoring individual features. Adapt against real data, not fixture data. Never overwrite later simulation work by reverting to the archive.

## Development rules
Discuss one mechanic at a time; experiment with small populations, agree on behavior, implement only after approval and test before advancing. Separate simulation logic from rendering. Preserve existing saves; explicitly migrate and test future schema changes. Mutations must use commitChange before reporting success. Bump active asset versions together. Preserve natural capitalization, omit redundant type labels, explanatory subtitles and decorative status captions. Preserve legacy world names and corrupt saves; writes require shared locks.

## Simulation decisions
One unified market; consistent mechanics across eras; calendar starts Jan 1 1901. Starting world direction B: artists exist but no releases/history. Long-term 1,000+ artists, small test population first (exact size undecided). No artist traits, release behavior or points formulas agreed yet.

## Source and tests
index.html/styles.css: shell. js/calendar.mjs: UTC calendar and Monday chart milestones. js/worlds.mjs: world collection. js/storage.mjs: saves, locks, rollback. js/chart-dates.mjs: retained pure future chart date logic. js/app.mjs: navigation and controls. Run Node 22+: `node --test tests/*.test.mjs`. Simulated DOM/storage tests are not live browser tests.
