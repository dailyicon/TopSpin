# Top Spin

Static music industry simulator hosted on GitHub Pages. No build step or runtime dependencies.

## V0.9.39 — artist directory restored
Artists display the original alphabetical coral artwork grid and simple artist profiles with released songs. Songs displays title, artist and release date without internal IDs. Identity metadata (ID, gender, member count, type) remains stored but is not displayed. User verified the debut, Tuesday schedule, no intervening releases and refresh behavior in V0.9.38. Release mechanics and save format unchanged. Charts, Albums, Records and Settings remain empty. Archived interface remains untouched. Save envelope and localStorage key `topspin:worlds:v1` retained; individual worlds use schema 2. Schema-1 worlds preserve their identity/calendar and deterministically replay test releases from January 1 through their existing date on load, persisted at next successful mutation. Failed saves roll back calendar and releases together. No popularity, points, song quality, albums or chart scoring.

## Preserved interface
The entire V0.9.36 source, fixtures, styling and regression suite is frozen on [archive/interface-v0.9.36](https://github.com/dailyicon/TopSpin/tree/archive/interface-v0.9.36), commit `21be1d12b6525d20f3e945529e8e67e9ad50b3a2`. Read [INTERFACE-REFERENCE.md](INTERFACE-REFERENCE.md) before restoring individual features. Adapt against real data, not fixture data. Never overwrite later simulation work by reverting to the archive.

## Development rules
Discuss one mechanic at a time; experiment with small populations, agree on behavior, implement only after approval and test before advancing. Separate simulation logic from rendering. Preserve existing saves; explicitly migrate and test future schema changes. Mutations must use commitChange before reporting success. Bump active asset versions together. Preserve natural capitalization, omit redundant type labels, explanatory subtitles and decorative status captions. Preserve legacy world names and corrupt saves; writes require shared locks.

## Simulation decisions
One unified market; consistent mechanics across eras; calendar starts Jan 1 1901. Long-term 1,000+ artists, fictional songs eventually. For this temporary experiment: 10 agreed real artist identities (ID, name, gender composition, member count, type), 20 real song titles per artist kept outside world records, every artist present at Pre-Launch. All debut Jan 1, 1901; subsequently release only Tuesdays with independent uniformly chosen waits of 1–5 weeks; choose an unused title uniformly; no duplicates and stop at 20. Song fields are ID, title, primary artist ID and ISO simulated release date. Seeded pseudorandom draws and next-release dates are saved separately from identity fields. No artist popularity or population-growth rules. Test pools are deliberately frozen for model version 1; replace via explicit migration when fictional generation is introduced.

## Source and tests
index.html/styles.css: shell. js/calendar.mjs: UTC calendar and Monday chart milestones. js/worlds.mjs: world collection. js/storage.mjs: saves, locks, rollback. js/chart-dates.mjs: retained pure future chart date logic. js/app.mjs: navigation and controls. Run Node 22+: `node --test tests/*.test.mjs`. Simulated DOM/storage tests are not live browser tests.

`js/test-catalog.mjs`: temporary roster and 200-title resource. `js/releases.mjs`: deterministic release model and bounded replay validation. Calendar milestones are retained but no rankings exist yet.

`js/catalog-view.mjs`: name-only artist directory and placeholder artwork adapted from the archived design. Keep internal simulation metadata hidden unless explicitly requested.

V0.9.40: artwork names wrap between words only; the entire name shrinks uniformly to fit both measured text width and height. No changes to releases or saves.

## V0.9.41 — temporary weekly points experiment
Top Songs returns with actual simulated releases, archived coral framed artwork and Monday date navigation. Each song debuts at a uniformly drawn integer 50–150, then each subsequent week changes by a uniformly drawn integer −25 through +20, clamped at zero. All songs continue accumulating weekly history, including zero-point and off-chart songs; positive scores only qualify for Top 100. Ties use ascending stable song ID. Peak, movement and chart weeks derive from genuine historical rankings. Song titles link to weekly score/rank history including unranked weeks. No album chart, popularity, streaming or sales model. Version-1 scoring is deterministic from saved world ID, release IDs and dates, independent of release RNG; history is reconstructed on demand and cached in memory, not stored as redundant weekly arrays. Existing saves default to model 1, newly created or advanced worlds explicitly save pointsModelVersion:1; no release history is changed. Long-running historical queries may need future optimization. This is a test formula, not a permanent scoring model. Preserve model versions when changing the formula later.
