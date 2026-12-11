import { MAX_DAYS, dateForDay, dateFormatter } from './calendar.mjs';
import { worlds, activeWorld, addWorld, selectWorld, renameWorld, deleteWorld, ensureActiveWorld, worldDate, worldPhase, advanceWorld, normalizeWorldName } from './worlds.mjs';
import { initializeSave, commitChange } from './storage.mjs';

const timeControls = document.querySelector('.time-controls');
const dateLabel = document.getElementById('current-date');
const chartLabel = document.getElementById('latest-chart');
const beginButton = document.getElementById('begin-simulation');
const timeButtons = document.getElementById('time-buttons');
const advanceDayButton = document.getElementById('advance-day');
const advanceWeekButton = document.getElementById('advance-week');
function renderTime() {
  if (!activeWorld) return;
  const calendar = activeWorld.calendar;
  const started = worldPhase(activeWorld) === 'active';
  dateLabel.textContent = started ? dateFormatter.format(dateForDay(calendar.completedDays)) : 'Pre-Launch';
  chartLabel.textContent = calendar.latestChartDay === null ? 'None yet' : dateFormatter.format(dateForDay(calendar.latestChartDay));
  beginButton.hidden = started;
  timeButtons.hidden = !started;
  advanceDayButton.disabled = calendar.completedDays >= MAX_DAYS;
  advanceWeekButton.disabled = calendar.completedDays + 7 > MAX_DAYS;
}
beginButton.addEventListener('click', async () => {
  if (!activeWorld) return;
  const calendar = activeWorld.calendar;
  if (!timeControls.hidden && calendar.completedDays === 0) { if (await commitChange(() => advanceWorld(activeWorld, 1))) { renderTime(); advanceDayButton.focus(); } }
});
advanceDayButton.addEventListener('click', async () => {
  if (!activeWorld) return;
  const calendar = activeWorld.calendar;
  if (!timeControls.hidden && calendar.completedDays > 0 && calendar.completedDays < MAX_DAYS) { if (await commitChange(() => advanceWorld(activeWorld, 1))) renderTime(); }
});
advanceWeekButton.addEventListener('click', async () => {
  if (!activeWorld) return;
  const calendar = activeWorld.calendar;
  if (!timeControls.hidden && calendar.completedDays > 0 && calendar.completedDays + 7 <= MAX_DAYS) { if (await commitChange(() => advanceWorld(activeWorld, 7))) renderTime(); }
});
const pages = {"home":{"label":"Home","width":"standard"},"charts":{"label":"Charts","width":"wide"},"artists":{"label":"Artists","width":"wide"},"songs":{"label":"Songs","width":"wide"},"albums":{"label":"Albums","width":"wide"},"records":{"label":"Records","width":"wide"},"settings":{"label":"Settings","width":"narrow"}};
const menuPages = {menu: 'Top Spin', 'new-world': 'New World', 'load-world': 'Load World', 'menu-settings': 'Settings'};
function resolvePage(hash,pages) {
  const key = hash.slice(1);
  return Object.prototype.hasOwnProperty.call(pages,key) ||
    Object.prototype.hasOwnProperty.call(menuPages,key) ? key : 'menu';
}
const menuView = document.querySelector('.menu-view');
const menuScreens = [...document.querySelectorAll('.menu-screen')];
const gameHeader = document.querySelector('.site-header');
const gameShell = document.querySelector('.site-shell');
const links = [...document.querySelectorAll('.rail-item')];
const content = document.querySelector('.page-content');
const heading = document.querySelector('.page-heading');
const worldName = document.getElementById('active-world-name');
const worldForm = document.getElementById('new-world-form');
const worldInput = document.getElementById('world-name');
const worldError = document.getElementById('world-form-error');
const worldList = document.getElementById('world-list');
const worldListEmpty = document.getElementById('world-list-empty');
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
  worldList.replaceChildren();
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
    name.textContent = world.name;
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
      if (!await commitChange(() => { if (!selectWorld(world.id)) throw new Error('Invalid world'); })) return;
      if (resolvePage(location.hash, pages) === 'load-world') { location.hash = '#home'; renderPage(true); }
    });
    const actions = document.createElement('div');
    actions.className = 'world-actions';
    const rename = document.createElement('button');
    rename.type = 'button'; rename.className = 'world-action icon-action'; rename.title = 'Rename'; rename.append(directoryIcon('rename'));
    rename.setAttribute('aria-label', 'Rename ' + world.name);
    const remove = document.createElement('button');
    remove.type = 'button'; remove.className = 'world-action danger icon-action'; remove.title = 'Delete'; remove.append(directoryIcon('delete'));
    remove.setAttribute('aria-label', 'Delete ' + world.name);
    rename.addEventListener('click', () => {
      if (resolvePage(location.hash, pages) !== 'load-world' || !worlds.has(world.id)) return;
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
        catch { error.textContent = 'Enter a world name (1–80 characters).'; error.hidden = false; field.focus(); return; }
        if (await commitChange(() => { if (!renameWorld(world.id,name)) throw new Error('Invalid world'); })) {
          if (resolvePage(location.hash, pages) === 'load-world') renderWorldList(world.id);
        }
      });
      cancel.addEventListener('click', () => renderWorldList(world.id));
      row.replaceChildren(form); field.focus(); field.select();
    });
    remove.addEventListener('click', async () => {
      if (resolvePage(location.hash, pages) !== 'load-world' || !worlds.has(world.id)) return;
      if (!window.confirm('Delete "' + world.name + '"? This cannot be undone.')) return;
      if (!await commitChange(() => { if (!deleteWorld(world.id)) throw new Error('Invalid world'); })) return;
      if (resolvePage(location.hash, pages) !== 'load-world') return;
      renderWorldList(activeWorld?.id);
      if (!worlds.size) menuScreens.find(s => s.dataset.menu === 'load-world')?.querySelector('h1')?.focus({preventScroll:true});
    });
    actions.append(rename,remove); row.append(button,actions); worldList.append(row);
    if (world.id === focusId) focusTarget = button;
  }
  focusTarget?.focus({preventScroll:true});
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
  catch { showWorldError('Enter a world name (1–80 characters).'); worldInput.focus(); return; }
  if (!await commitChange(() => { selectWorld(addWorld(name).id); })) return;
  worldForm.reset();
  showWorldError('');
  renderTime();
  if (resolvePage(location.hash, pages) === 'new-world') { location.hash = '#home'; renderPage(true); }
});
function syncHeaderHeight() {
  if (!gameHeader.hidden) {
    const height = gameHeader.getBoundingClientRect().height;
    if (height > 0) document.documentElement.style.setProperty('--header-height', Math.ceil(height) + 'px');
  }
}
if (typeof ResizeObserver === 'function') {
  const observer = new ResizeObserver(syncHeaderHeight);
  observer.observe(gameHeader);
}
window.addEventListener('resize', syncHeaderHeight);
async function renderPage(moveFocus = false) {
  const key = resolvePage(location.hash, pages);
  if (location.hash && location.hash !== '#' + key) {
    history.replaceState(null, '', '#' + key);
  }
  const isMenu = Object.prototype.hasOwnProperty.call(menuPages, key);
  if (!isMenu && !activeWorld) {
    if (!await commitChange(() => ensureActiveWorld())) {
      if (resolvePage(location.hash, pages) === key) { history.replaceState(null, '', '#menu'); return renderPage(moveFocus); }
      return;
    }
    // Navigation may have changed while waiting for the storage lock.
    return renderPage(moveFocus);
  }
  menuView.hidden = !isMenu;
  gameHeader.hidden = isMenu;
  gameShell.hidden = isMenu;
  document.documentElement.dataset.page = key;
  for (const screen of menuScreens) screen.hidden = screen.dataset.menu !== key;
  if (isMenu) {
    timeControls.hidden = true;
    if (key === 'load-world') renderWorldList();
    document.title = 'Top Spin';
    if (moveFocus) menuScreens.find(screen => !screen.hidden)?.querySelector('h1')?.focus({preventScroll: true});
    window.scrollTo(0, 0);
    return;
  }
  renderTime();
  const page = pages[key];
  heading.textContent = page.label;
  worldName.hidden = key !== 'home';
  worldName.textContent = activeWorld.name;
  content.dataset.width = page.width;
  document.title = 'Top Spin';
  for (const link of links) {
    if (link.getAttribute('href') === '#' + key) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  timeControls.hidden = key === 'settings';
  syncHeaderHeight();
  if (moveFocus) heading.focus({preventScroll: true});
  window.scrollTo(0, 0);
}
// Avoid redundant history entries when clicking the current page.
links.forEach(link => link.addEventListener('click', event => {
  if (link.getAttribute('aria-current') === 'page' && event.button === 0 &&
      !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
  }
}));
window.addEventListener('hashchange', () => renderPage(true));
initializeSave();
renderPage();
renderTime();
