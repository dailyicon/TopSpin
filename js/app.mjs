import { MAX_DAYS, dateForDay, dateFormatter } from './calendar.mjs?v=0.9.35';
import { worlds, activeWorld, addWorld, selectWorld, renameWorld, deleteWorld, worldDate, worldPhase, advanceWorld, normalizeWorldName, worldNameAvailable, worldNameDuplicated } from './worlds.mjs?v=0.9.35';
import { initializeSave, commitChange, saveStatus, subscribeSaveStatus } from './storage.mjs?v=0.9.35';
import { renderSampleChart, fitSampleChartTitles, fillPlaceholderCover, fitPlaceholderCovers, sampleArtistNames, sampleArtistRoute, sampleSongs, sampleSongRoute, sampleAlbums, sampleAlbumRoute, renderSampleDirectory } from './sample-charts.mjs?v=0.9.35';
import { chartDateValue, chartDayFromDate, createChartBrowseState, FIRST_CHART_DAY } from './chart-dates.mjs?v=0.9.35';
import { renderSongHistory } from './song-history.mjs?v=0.9.35';

const timeControls = document.querySelector('.time-controls');
const dateLabel = document.getElementById('current-date');
const beginButton = document.getElementById('begin-simulation');
const timeButtons = document.getElementById('time-buttons');
const advanceDayButton = document.getElementById('advance-day');
const advanceWeekButton = document.getElementById('advance-week');
let editingId=null, renderedKey=null, routeEpoch=0, listControls=[];
function unavailable(){const s=saveStatus();return s.busy||!!s.blocked;}
function updateControls(){
  const {busy,blocked}=saveStatus(), day=activeWorld?.calendar.completedDays??0;
  beginButton.disabled=busy||!!blocked||!activeWorld||day!==0;
  advanceDayButton.disabled=busy||!!blocked||!activeWorld||day===0||day>=MAX_DAYS;
  advanceWeekButton.disabled=busy||!!blocked||!activeWorld||day===0||day+7>MAX_DAYS;
  continueLink.setAttribute('aria-disabled',String(!activeWorld||busy));
  worldInput.disabled=busy||!!blocked;createButton.disabled=busy||!!blocked;
  for(const {element,kind,id} of listControls) element.disabled=busy||
    (!!blocked&&kind!=='open'&&kind!=='cancel')||
    (editingId!==null&&(id!==editingId||['open','rename','delete'].includes(kind)));
}
function track(element,kind,id){listControls.push({element,kind,id});}
async function applyChange(change,onSuccess,focusId=null){
  if(unavailable())return false;
  const epoch=routeEpoch, origin=location.hash;
  const ok=await commitChange(change);
  const same=epoch===routeEpoch&&origin===location.hash;
  if(ok){
    editingId=null;
    if(same&&onSuccess)onSuccess();
    renderPage(true,same?focusId:null,true);
  }else if(renderedKey!==resolvePage(location.hash,pages))renderPage(true);
  updateControls();return ok;
}
function renderTime() {
  if (!activeWorld) return;
  const calendar = activeWorld.calendar;
  const started = worldPhase(activeWorld) === 'active';
  dateLabel.textContent = started ? dateFormatter.format(dateForDay(calendar.completedDays)) : 'Pre-Launch';
  beginButton.hidden = started;
  timeButtons.hidden = !started;
  updateControls();
}
async function advance(days,begin=false){
  if(unavailable()||!activeWorld||timeControls.hidden||resolvePage(location.hash,pages)!==renderedKey)return;
  const id=activeWorld.id,day=activeWorld.calendar.completedDays,epoch=routeEpoch,origin=location.hash;
  if((begin?day!==0:day===0)||day+days>MAX_DAYS)return;
  const ok=await applyChange(()=>{if(activeWorld?.id!==id)throw Error('World changed');advanceWorld(worlds.get(id),days);});
  if(ok&&begin&&epoch===routeEpoch&&origin===location.hash&&!timeControls.hidden)advanceDayButton.focus({preventScroll:true});
}
beginButton.addEventListener('click',()=>advance(1,true));
advanceDayButton.addEventListener('click',()=>advance(1));
advanceWeekButton.addEventListener('click',()=>advance(7));
const pages = {"home":{"label":"Home","width":"standard"},"charts":{"label":"Charts","width":"wide"},"top-songs":{"label":"Top Songs","width":"wide","parent":"charts"},"top-albums":{"label":"Top Albums","width":"wide","parent":"charts"},"artists":{"label":"Artists","width":"wide"},"songs":{"label":"Songs","width":"wide"},"albums":{"label":"Albums","width":"wide"},"records":{"label":"Records","width":"wide"},"settings":{"label":"Settings","width":"narrow"}};
// Profile routes are derived from the temporary catalog, not saved world data.
for (const name of sampleArtistNames()) {
  pages[sampleArtistRoute(name)] = {label:name,width:'wide',parent:'artists',artistProfile:true};
}
for (const {title,artist} of sampleSongs()) {
  pages[sampleSongRoute(title,artist)] = {label:title,width:'wide',parent:'songs',songProfile:true,artist};
}
for (const {title,artist} of sampleAlbums()) {
  pages[sampleAlbumRoute(title,artist)] = {label:title,width:'wide',parent:'albums',albumProfile:true,artist};
}
const menuPages = {menu: 'Top Spin', 'new-world': 'New World', 'load-world': 'Load World', 'menu-settings': 'Settings'};
function resolvePage(hash,pages) {
  const raw = hash.slice(1);
  const key = raw === 'hot-100' ? 'top-songs' : raw === 'top-200' ? 'top-albums' : raw;
  return Object.prototype.hasOwnProperty.call(pages,key) ||
    Object.prototype.hasOwnProperty.call(menuPages,key) ? key : key.startsWith('artist/') ? 'artists' : key.startsWith('song/') ? 'songs' : key.startsWith('album/') ? 'albums' : 'menu';
}
const menuView = document.querySelector('.menu-view');
const menuScreens = [...document.querySelectorAll('.menu-screen')];
const gameHeader = document.querySelector('.site-header');
const gameShell = document.querySelector('.site-shell');
const links = [...document.querySelectorAll('.rail-item')];
const content = document.querySelector('.page-content');
const heading = document.querySelector('.page-heading');
const artistProfileCover = document.getElementById('artist-profile-cover');
const songProfileCover = document.getElementById('song-profile-cover');
const albumProfileCover = document.getElementById('album-profile-cover');
const songProfileArtist = document.getElementById('song-profile-artist');
const pageTitleRow = document.getElementById('page-title-row');
const chartDirectory = document.getElementById('chart-directory');
const artistDirectory = document.getElementById('artist-directory');
const albumDirectory = document.getElementById('album-directory');
const songDirectory = document.getElementById('song-directory');
const renderedCatalogs = new Set();
const artistDiscography = document.getElementById('artist-discography');
const discographyAlbums = document.getElementById('discography-albums');
const discographySongs = document.getElementById('discography-songs');
const discographyAlbumsEmpty = document.getElementById('discography-albums-empty');
const discographySongsEmpty = document.getElementById('discography-songs-empty');
let renderedDiscographyArtist = null;
const songChartHistory=document.getElementById('song-chart-history');
const songHistoryNodes={
  peak:document.getElementById('song-history-peak'),
  weeks:document.getElementById('song-history-weeks'),
  graph:document.getElementById('song-history-graph'),
  table:document.getElementById('song-history-table')
};
let renderedSongHistory=null;
const sampleChartPanel = document.getElementById('sample-chart');
const sampleChartTable = document.getElementById('sample-chart-table');
let renderedSampleChart = null;
const chartPrev = document.getElementById('chart-prev');
const chartNext = document.getElementById('chart-next');
const chartDate = document.getElementById('chart-date');
const chartLatest = document.getElementById('chart-latest');
const chartBrowse = createChartBrowseState();
function renderChartDate() {
  const {latest,selected}=chartBrowse.sync(activeWorld);
  chartDate.disabled=!latest;
  chartDate.max=chartDateValue(latest);
  chartDate.value=chartDateValue(selected);
  chartPrev.disabled=!selected||selected<=FIRST_CHART_DAY;
  chartNext.disabled=!selected||selected>=latest;
  chartLatest.disabled=!selected||selected===latest;
}
function chartViewActive() {
  return !!activeWorld && !sampleChartPanel.hidden &&
    pages[resolvePage(location.hash,pages)]?.parent==='charts';
}
chartPrev.addEventListener('click',()=>{
  if(!chartViewActive()||chartPrev.disabled)return;
  const {selected}=chartBrowse.sync(activeWorld);
  chartBrowse.choose(activeWorld,selected-7);renderChartDate();
});
chartNext.addEventListener('click',()=>{
  if(!chartViewActive()||chartNext.disabled)return;
  const {selected}=chartBrowse.sync(activeWorld);
  chartBrowse.choose(activeWorld,selected+7);renderChartDate();
});
chartLatest.addEventListener('click',()=>{
  if(!chartViewActive()||chartLatest.disabled)return;
  chartBrowse.latest(activeWorld);renderChartDate();
});
chartDate.addEventListener('change',()=>{
  if(!chartViewActive()||chartDate.disabled)return;
  const day=chartDayFromDate(chartDate.value,chartBrowse.sync(activeWorld).latest);
  if(day!==null)chartBrowse.choose(activeWorld,day);
  renderChartDate();
});
const worldName = document.getElementById('active-world-name');
const worldForm = document.getElementById('new-world-form');
const worldInput = document.getElementById('world-name');
const worldError = document.getElementById('world-form-error');
const worldList = document.getElementById('world-list');
const worldListEmpty = document.getElementById('world-list-empty');
const continueLink=document.getElementById('continue-world'),createButton=document.getElementById('create-world');
continueLink.addEventListener('click',event=>{if(!activeWorld||saveStatus().busy)event.preventDefault();});
function goHome(){location.hash='#home';}
function directoryIcon(kind) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.7');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', {
    disc: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    rename: 'm4 16 13-13 4 4L8 20H4z M14 6l4 4',
    delete: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7'
  }[kind]);
  svg.append(path);
  return svg;
}
function renderWorldList(focusId = null) {
  worldList.replaceChildren(); listControls=[];
  worldListEmpty.hidden = worlds.size > 0;
  let focusTarget = null;
  for (const world of Array.from(worlds.values()).reverse()) {
    const row = document.createElement('div');
    row.className = 'world-row';
    row.dataset.current = String(world.id === activeWorld?.id);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'menu-link world-choice';
    if (world.id === activeWorld?.id) button.setAttribute('aria-current', 'true');
    const details = document.createElement('span');
    details.className = 'world-details';
    const name = document.createElement('span');
    name.className = 'world-label';
    name.textContent = world.name + (worldNameDuplicated(world) ? ' ('+world.id.slice(-8)+')' : '');
    const date = document.createElement('span');
    date.className = 'world-date';
    date.textContent = worldDate(world);
    details.append(name, date);
    const disc = directoryIcon('disc');
    disc.setAttribute('class', 'directory-disc');
    button.append(disc, details);
    if (world.id === activeWorld?.id) {
      const current = document.createElement('span');
      current.className = 'world-date';
      current.textContent = 'Current';
      button.append(current);
    }
    button.addEventListener('click', async () => {
      if (resolvePage(location.hash, pages) !== 'load-world' || !worlds.has(world.id)) return;
      if(saveStatus().busy||editingId!==null)return;
      if(saveStatus().blocked){if(selectWorld(world.id)){goHome();renderPage(true);}return;}
      await applyChange(()=>{if(!selectWorld(world.id))throw Error('Invalid world');},goHome);
    });
    track(button,'open',world.id);
    const actions = document.createElement('div');
    actions.className = 'world-actions';
    const rename = document.createElement('button');
    rename.type = 'button'; rename.className = 'world-action icon-action'; rename.title = 'Rename'; rename.append(directoryIcon('rename'));
    rename.setAttribute('aria-label', 'Rename ' + world.name);
    const remove = document.createElement('button');
    remove.type = 'button'; remove.className = 'world-action danger icon-action'; remove.title = 'Delete'; remove.append(directoryIcon('delete'));
    remove.setAttribute('aria-label', 'Delete ' + world.name);
    track(rename,'rename',world.id);track(remove,'delete',world.id);
    rename.addEventListener('click', () => {
      if (resolvePage(location.hash, pages) !== 'load-world' || !worlds.has(world.id)) return;
      if(unavailable()||editingId!==null)return;
      editingId=world.id;
      const form = document.createElement('form'); form.className = 'rename-form'; form.noValidate = true;
      const field = document.createElement('input'); field.type = 'text'; field.className = 'rename-field'; field.value = world.name; field.maxLength = 160; field.required = true;
      field.setAttribute('aria-label', 'World name');
      const error = document.createElement('p'); error.className = 'rename-error'; error.hidden = true; error.setAttribute('role','alert');
      const controls = document.createElement('div'); controls.className = 'world-actions';
      const save = document.createElement('button'); save.type = 'submit'; save.className = 'world-action'; save.textContent = 'Save';
      const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'world-action'; cancel.textContent = 'Cancel';
      controls.append(save,cancel); form.append(field,error,controls);
      form.addEventListener('submit', async event => {
        event.preventDefault();
        if (resolvePage(location.hash, pages) !== 'load-world' || !worlds.has(world.id)) return;
        let name;
        try { name = normalizeWorldName(field.value); }
        catch { error.textContent = 'Enter a visible world name (1–80 characters).'; error.hidden = false; field.focus(); return; }
        if(unavailable()||editingId!==world.id)return;
        if(name!==worlds.get(world.id).name&&!worldNameAvailable(name,world.id)){error.textContent='A world with that name already exists.';error.hidden=false;field.focus();return;}
        await applyChange(()=>{if(!renameWorld(world.id,name))throw Error('Invalid world');},null,world.id);
      });
      cancel.addEventListener('click',()=>{if(saveStatus().busy)return;editingId=null;renderWorldList(world.id);});
      field.addEventListener('keydown',event=>{if(event.key==='Escape'&&!saveStatus().busy){event.preventDefault();cancel.click();}});
      track(field,'edit',world.id);track(save,'save',world.id);track(cancel,'cancel',world.id);
      row.replaceChildren(form);updateControls();field.focus();field.select();
    });
    remove.addEventListener('click', async () => {
      if (resolvePage(location.hash, pages) !== 'load-world' || !worlds.has(world.id)) return;
      if(unavailable()||editingId!==null)return;
      if (!window.confirm('Delete "' + world.name + '"? This cannot be undone.')) return;
      const epoch=routeEpoch,origin=location.hash;
      const ok=await applyChange(()=>{if(!deleteWorld(world.id))throw Error('Invalid world');});
      if(ok&&epoch===routeEpoch&&origin===location.hash){
        const target=listControls.find(c=>c.kind==='open'&&c.id===activeWorld?.id)?.element;
        (target||menuScreens.find(s=>s.dataset.menu==='load-world')?.querySelector('h1'))?.focus({preventScroll:true});
      }
    });
    actions.append(rename,remove); row.append(button,actions); worldList.append(row);
    if (world.id === focusId) focusTarget = button;
  }
  updateControls();focusTarget?.focus({preventScroll:true});
}
function showWorldError(message) {
  worldError.textContent = message;
  worldError.hidden = !message;
  if (message) {
    worldInput.setAttribute('aria-invalid', 'true');
    worldInput.setAttribute('aria-describedby', 'world-form-error');
  } else {
    worldInput.removeAttribute('aria-invalid');
    worldInput.removeAttribute('aria-describedby');
  }
}
worldInput.addEventListener('input', () => showWorldError(''));
worldForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (resolvePage(location.hash, pages) !== 'new-world') return;
  let name;
  try { name = normalizeWorldName(worldInput.value); }
  catch { showWorldError('Enter a visible world name (1–80 characters).'); worldInput.focus(); return; }
  if(unavailable())return;
  if(!worldNameAvailable(name)){showWorldError('A world with that name already exists.');worldInput.focus();return;}
  const ok=await applyChange(()=>{selectWorld(addWorld(name).id);},goHome);
  if(ok){worldForm.reset();showWorldError('');}
});
function syncHeaderHeight() {
  if (!gameHeader.hidden) {
    const height = gameHeader.getBoundingClientRect().height;
    if (height > 0) document.documentElement.style.setProperty('--header-height', Math.ceil(height) + 'px');
  }
}
function refitChartTitles(){
  if(!sampleChartPanel.hidden&&!gameShell.hidden)fitSampleChartTitles(sampleChartTable);
}
function refitArtwork(){
  if(!gameShell.hidden)fitPlaceholderCovers(gameShell);
}
if (typeof ResizeObserver === 'function') {
  const observer = new ResizeObserver(syncHeaderHeight);
  observer.observe(gameHeader);
  let lastChartWidth=-1;
  const chartObserver=new ResizeObserver(entries=>{
    const width=entries[0]?.contentRect.width;
    if(width!==lastChartWidth){lastChartWidth=width;refitChartTitles();}
  });
  chartObserver.observe(sampleChartTable);
}
window.addEventListener('resize', syncHeaderHeight);
window.addEventListener('resize', refitChartTitles);
window.addEventListener('resize', refitArtwork);
if(document.fonts){
  document.fonts.ready.then(refitChartTitles);
  document.fonts.ready.then(refitArtwork);
  document.fonts.addEventListener?.('loadingdone',refitChartTitles);
  document.fonts.addEventListener?.('loadingdone',refitArtwork);
}
function renderPage(moveFocus=false,focusId=null,refresh=false){
  let key=resolvePage(location.hash,pages);
  if(!Object.prototype.hasOwnProperty.call(menuPages,key)&&!activeWorld){
    if(saveStatus().busy){routeEpoch++;return;}
    key=saveStatus().blocked?'load-world':'new-world';history.replaceState(null,'','#'+key);
  }
  const changed=renderedKey!==key;
  if(changed){routeEpoch++;editingId=null;}
  renderedKey=key;
  if(!changed&&!refresh){updateControls();return;}
  moveFocus=changed&&moveFocus;
  if (location.hash && location.hash !== '#' + key) {
    history.replaceState(null, '', '#' + key);
  }
  const isMenu = Object.prototype.hasOwnProperty.call(menuPages, key);
  menuView.hidden = !isMenu;
  gameHeader.hidden = isMenu;
  gameShell.hidden = isMenu;
  document.documentElement.dataset.page = key;
  for (const screen of menuScreens) screen.hidden = screen.dataset.menu !== key;
  if (isMenu) {
    timeControls.hidden = true;
    if (key === 'load-world') renderWorldList(focusId);
    updateControls();
    document.title = 'Top Spin';
    if (moveFocus) menuScreens.find(screen => !screen.hidden)?.querySelector('h1')?.focus({preventScroll: true});
    if(changed)window.scrollTo(0,0);
    return;
  }
  renderTime();
  const page = pages[key];
  heading.textContent = page.label;
  artistProfileCover.hidden = !page.artistProfile;
  artistDiscography.hidden = !page.artistProfile;
  if(page.artistProfile&&renderedDiscographyArtist!==page.label){
    const albumCount=renderSampleDirectory(discographyAlbums,'albums',page.label);
    const songCount=renderSampleDirectory(discographySongs,'songs',page.label);
    discographyAlbumsEmpty.hidden=albumCount!==0;
    discographySongsEmpty.hidden=songCount!==0;
    renderedDiscographyArtist=page.label;
  }
  pageTitleRow.dataset.artistProfile = String(!!page.artistProfile);
  pageTitleRow.dataset.songProfile = String(!!page.songProfile);
  songProfileCover.hidden = !page.songProfile;
  songChartHistory.hidden = !page.songProfile;
  if(page.songProfile&&renderedSongHistory!==key){
    renderSongHistory(songHistoryNodes,page.label,page.artist);
    renderedSongHistory=key;
  }
  albumProfileCover.hidden = !page.albumProfile;
  pageTitleRow.dataset.albumProfile = String(!!page.albumProfile);
  if(page.artistProfile)fillPlaceholderCover(artistProfileCover,page.label);
  if(page.songProfile)fillPlaceholderCover(songProfileCover,page.label);
  if(page.albumProfile)fillPlaceholderCover(albumProfileCover,page.label);
  const releaseProfile=page.songProfile||page.albumProfile;
  songProfileArtist.hidden = !releaseProfile;
  songProfileArtist.textContent = releaseProfile ? page.artist : '';
  if(releaseProfile)songProfileArtist.setAttribute('href','#'+sampleArtistRoute(page.artist));
  else songProfileArtist.removeAttribute('href');
  worldName.hidden = key !== 'home';
  worldName.textContent = activeWorld.name;
  content.dataset.width = page.width;
  chartDirectory.hidden = key !== 'charts';
  artistDirectory.hidden = key !== 'artists';
  albumDirectory.hidden = key !== 'albums';
  songDirectory.hidden = key !== 'songs';
  if ((key==='artists'||key==='albums'||key==='songs')&&!renderedCatalogs.has(key)) {
    renderSampleDirectory(key==='artists'?artistDirectory:key==='albums'?albumDirectory:songDirectory,key);
    renderedCatalogs.add(key);
  }
  sampleChartPanel.hidden = page.parent !== 'charts';
  // Keep the selected date tied to the active world, even off chart pages.
  chartBrowse.sync(activeWorld);
  if (!sampleChartPanel.hidden) {
    renderChartDate();
    if (renderedSampleChart !== key) {
      renderSampleChart(sampleChartTable,key);
      renderedSampleChart = key;
    }
    refitChartTitles();
  }
  refitArtwork();
  document.title = 'Top Spin';
  for (const link of links) {
    if (link.getAttribute('href') === '#' + key) link.setAttribute('aria-current', 'page');
    else if (page.parent && link.getAttribute('href') === '#' + page.parent) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  timeControls.hidden = key === 'settings';
  syncHeaderHeight();
  if (moveFocus) heading.focus({preventScroll: true});
  if(changed)window.scrollTo(0,0);
}
// Avoid redundant history entries when clicking the current page.
links.forEach(link => link.addEventListener('click', event => {
  if (link.getAttribute('aria-current') === 'page' && event.button === 0 &&
      !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
  }
}));
window.addEventListener('hashchange', () => renderPage(true));
subscribeSaveStatus(updateControls);
initializeSave();
renderPage();
renderTime();
updateControls();
