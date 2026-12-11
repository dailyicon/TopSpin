# Interface reference — frozen V0.9.36

Full implementation: [archive/interface-v0.9.36](https://github.com/dailyicon/TopSpin/tree/archive/interface-v0.9.36), 21be1d12b6525d20f3e945529e8e67e9ad50b3a2. Includes all original files and tests. Use as authoritative reference and restore selectively against actual world data.

## Global identity
Cream #fff3d4 grid, coral #bc4e3f, teal #79bfb3, gold #f9b653, espresso #382a25. Lilita One headings, Outfit body. Natural case for names. Icon-only coral sidebar, hidden scrollbar with normal scrolling. Flat main menu, world create/load/rename/delete, Continue. Header date + Day/Week + Main Menu + version, Pre-Launch Begin Simulation. No redundant type labels, subtitles, empty metadata dashes or sample-data captions.

## Charts
160px square chart tiles, Top Songs coral and Top Albums teal; both centered cream framed style C, inset border and horizontal rules. No Top Artists filler. Top Songs/Albums 100 rows, Rank/Move/Song or Album/Peak/Wks/Points. Left-aligned 810px max width, 620px min with horizontal scroll; column percentages 9/10/48/10/10/13. Artwork 40px, linked title and artist, all bold rows; alternating cream and first-row gold; coral rank, green/red arrows, blue steady, gold NEW, orange RE. Title one line with actual-font shrink in 0.1px increments, no ellipses, default 19px. Previous/next/date/Latest browse controls; Monday dates snap/clamp, first chart Jan 7 1901; historical view independent of sim date, latest follows advancement, history stays, shared selection, resets on world switch. No actual chart history in prototype.

## Catalogs and profiles
Artists/songs/albums directories alphabetical, 120px tiles. Artist discographies 160px tiles, Albums then Songs; no redundant artist labels within own discography. All names and artwork linked. Artist and album profile artwork 112px, song 144px, natural name headings; song and album link artist. All placeholder covers coral with cream Lilita One centered name text (style A); automatic wrapping/shrinking, original spelling. Same art throughout directories, profiles, discographies, chart thumbnails. Future song artwork inheritance from associated album preferred; standalone singles undecided.
Song history: two centered cards Peak and Weeks on chart; graph left and table right 1.3:1, stack <=1100px. Rank #1 top/#100 bottom; line, dots, gaps for off-chart weeks, native tooltips. Table Date/Rank/Move/Points, date 14px, graph dates 13px, centered Move. No Chart History heading, Weeks at #1 card, empty metadata, slider or highlighting. Prototype histories fictional, not tied to saved dates.

## Pending design decisions
Sort discographies by commercial success (metric undecided); more charts eventually; clickable history dates should open full weekly chart; album chart history undecided. Tracklists, associations, records, search, home content, settings, customization still pending. Player control undecided. Touring/awards/publicity/custom starting scenarios later.

## Restoration
Inspect archived index.html, styles.css, js/app.mjs, js/sample-charts.mjs, js/song-history.mjs, js/chart-dates.mjs, tests and README. Restore UI features one at a time with actual entity IDs and real chart records; do not use fictional sample names/history as live simulation data. Preserve current saves and any future simulation state; add tests for real records.

## Later artwork refinement (V0.9.40)
Keep words intact on placeholder covers. Measure the actual rendered text width and height, reduce the entire name to one common font size until it fits, wrap only between words, and center the result. Do not use emergency mid-word breaking. The active catalog-view.mjs implements this improvement over the frozen archive.

## Later tile sizing refinement (V0.9.44)
Artist discography songs now share the main Songs directory's 120px tiles, title size, gaps and responsive grid. The archived 160px discography sizing is superseded for song tiles. Keep chart tiles and profile headers unchanged.

## Maintenance refinement (V0.9.45)
Active coral is #b94b3d, a slight darkening of the archived #bc4e3f, for cream text contrast of approximately 4.60:1. Keep narrow profile headings shrinkable and able to wrap. Preserve catalog nodes during date-only changes and invalidate cached cover measurements when fonts, dimensions or text change.
