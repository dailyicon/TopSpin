# Top Spin

Static music industry simulator hosted on GitHub Pages. No build step or runtime dependencies.

## V0.9.43 — song artwork directories (artist and release foundation active)
Artists display the original alphabetical coral artwork grid and simple artist profiles with released songs. Songs and artist discographies display alphabetical coral artwork tiles instead of tables. Main Songs tiles show title and linked artist; artist discographies omit repeated artist names. Song profiles show artwork, title and linked artist without chart history. Release dates and IDs remain stored internally. Identity metadata (ID, gender, member count, type) remains stored but is not displayed. User verified the debut, Tuesday schedule, no intervening releases and refresh behavior in V0.9.38. Release mechanics and save format unchanged. Charts, Albums, Records and Settings remain empty. Archived interface remains untouched. Save envelope and localStorage key `topspin:worlds:v1` retained; individual worlds use schema 2. Schema-1 worlds preserve their identity/calendar and deterministically replay test releases from January 1 through their existing date on load, persisted at next successful mutation. Failed saves roll back calendar and releases together. No popularity, points, song quality, albums or chart scoring.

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

## Completed temporary chart experiment
The V0.9.41 random scoring experiment (50–150 debut points; weekly delta −25 to +20; zero floor; Top 100, historical browsing and individual song histories) is preserved on [archive/random-points-v0.9.41](https://github.com/dailyicon/TopSpin/tree/archive/random-points-v0.9.41), commit `957e4f7c02158c1900fd028e156e9636b056b7d5`, with all original code and 22 regression tests. The user verified NEW, RE, unchanged historical charts, matching song histories and refresh persistence in the browser. V0.9.42 removes the temporary points engine, chart rendering and score history from the active website; Charts is blank again. Existing V0.9.41 worlds retain their identity, dates, songs, artists, release RNG and schedules. The obsolete pointsModelVersion marker is dropped in memory at load and from storage on the next successful save. No actual commercial scoring has been agreed. Consult the verified archived chart implementation when the new scoring model is ready. The release experiment remains active; no release mechanics changed.

V0.9.44: artist discographies share the main Songs directory's 120px artwork tiles, typography, gaps and responsive layout. Only the section top margin differs. No simulation changes.

V0.9.45 maintenance: validate release state against deterministic replay with exact field sets and values independent of object field ordering (array order remains significant). Keep the existing catalog nodes when visible release counts, world and route are unchanged; cache measured cover fits until dimensions, text or font availability changes. Narrow profile headings can shrink and wrap; slightly darken coral to #b94b3d for 4.60:1 cream text contrast. No changes to artist/song pools, RNG, release scheduling, calendar, scoring, save schema or gameplay rules. The catalog render signature relies on model-1 append-only releases; expand it if later models allow editing/removing records.

V0.9.46: first experimental Endless Record Archive title screen. A lightweight original abstract record-sleeve SVG repeats behind a framed foreground menu, with slow decorative movement and reduced-motion support. Scoped to the main menu only; four buttons, routes and all simulation logic remain unchanged. No real album artwork or external image dependencies.

V0.9.47: redesign the title-screen archive with sixteen individually composed original sleeves, including geometric print, vinyl cutaway, waveform, typography and restrained paper detail. Sharper, higher-contrast colors and a lighter cream overlay replace the faded wallpaper effect. The repeating asset, drift distance and reduced-motion behavior remain consistent. No menu layout, functionality or simulation changes.

V0.9.48: final title-screen polish: cleaner printed sleeve framing, restrained shadows, less repetitive texture, corrected label detail, readable disabled Continue, narrower viewport spacing, rotation overscan and slower desktop motion (static on small screens and reduced-motion settings). Favicon matches the active coral. No new functions or simulation changes.

V0.9.50: restore the V0.9.48 title screen exactly (sixteen-sleeve diagonal archive and desktop drift). Retire the V0.9.49 illustrated shelf experiment, retained in Git history. Only version/cache references changed from V0.9.48; no simulation or save changes.
