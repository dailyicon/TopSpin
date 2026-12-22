# V0.9.51 experimental full-game preview

This is deliberately disposable and is not the agreed permanent simulation. The previous game is preserved unchanged at commit 02e4186bd8667cd2a6d99063f5863852493c80b4 and branch archive/pre-preview-v0.9.50. Root index.html loads the preview, while the previous js/, assets/ and styles.css remain untouched. The preview can also be opened at /TopSpin/preview/.

## Restore for V0.9.52
Restore the original root index.html from archive/pre-preview-v0.9.50, then update its visible version and original asset query versions and the matching legacy module references as appropriate. Do not migrate or overwrite the old save key. The separate preview directory may be retained as an archive. For a byte-for-byte baseline restore first compare the original root HTML and all legacy assets with commit 02e4186bd8667cd2a6d99063f5863852493c80b4.

## Preview
100/250/500/1,000 fictional artists, seeded worlds, 1901 start, manual day/week/four-week/year steps, 100-year horizon; singles, albums, tours, performances, revitalized catalog, collaborations, charts, archive, artist and release profiles, awards and year-end rankings, record tables, search and sort. Fictional title pools, fixed scaled economics, original procedural cover art. Dedicated IndexedDB topspin:preview:0.9.51, independent of legacy localStorage. Export/import JSON.

## Tests
Run node --test preview/engine.test.mjs. The engine is pure and separate from browser rendering. Browser QA should verify new world, progress, chart navigation, profiles, records, awards, rename, export/import, reload, stale tabs and mobile. Initial chart and album charts may be shorter than 100 before enough releases exist. The simulation model is exploratory, not statistically calibrated to real markets.
