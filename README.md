# Top Spin

Static music-industry simulator hosted on GitHub Pages. No build step or runtime dependencies.

## Source layout

- `index.html`: page structure and asset entry points.
- `styles.css`: design tokens, layout and reusable UI styles.
- `js/calendar.mjs`: UTC calendar, daily processing and Monday chart milestones.
- `js/worlds.mjs`: world identity, validation and in-memory collection.
- `js/storage.mjs`: versioned browser-local saves, write locking and rollback.
- `js/app.mjs`: navigation, rendering and event handlers.
- `tests/core.test.mjs`: calendar and world regression tests.
- `tests/maintenance.test.mjs`: asset versions, chart contrast, world names, chart browsing, catalog and simulated save/navigation regression tests.
- Run all tests with Node 22+: `node --test tests/*.test.mjs`. Simulated DOM and storage tests do not replace browser tests.

## Development rules

Keep changes small and scoped. Use functional interface labels only: no flavor text, taglines, decorative subtitles or redundant descriptions. Preserve existing worlds and the `topspin:worlds:v1` key; explicitly migrate and test any future schema changes. World mutations must use `commitChange` before being presented as successful. Keep simulation logic separate from DOM rendering. Add new systems in dedicated modules and regression tests alongside them. No backups or new gameplay mechanics in this refactor.

## V0.9.2 maintenance

Bump all module import and entry asset version queries together. Existing saves retain schema v1 and localStorage key. New names must be unique (case-insensitive, Unicode NFKC); existing duplicates are retained and distinguished by ID suffix. Continue never creates a world. Corrupt records are preserved; individually readable worlds can be inspected without writes. Writers share an IndexedDB transaction lock, with an additional Web Lock when available; world data remains in localStorage. If locking is unavailable writes are disabled. No new gameplay or backup system.

## V0.9.20 maintenance

New and renamed worlds require a visible character. Legacy names remain readable and renameable without changing the save schema. Chart text contrast and active-sidebar hover behavior have regression coverage.

## V0.9.22 song histories

The song profiles display deterministic, fictional histories in a graph and weekly table. The fixed final example week matches the Top Songs sample fixture. These histories do not depend on the world date or modify saves. They will be replaced by actual chart history once the music simulation exists.

### Interface copy preference

Do not add redundant type labels (such as “Song” above a song title), explanatory subtitles that repeat a section heading, or visible development-status/sample-data captions. Keep necessary functional labels, accessibility descriptions, validation messages and genuine warnings. Document temporary fixture data in the source and README instead of decorating every page with status text.
