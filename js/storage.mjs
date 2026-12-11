import { worlds, activeWorld, validWorld, restoreWorlds } from './worlds.mjs';

export const SAVE_KEY = 'topspin:worlds:v1';
const SAVE_SCHEMA_VERSION = 1;
const saveError = document.getElementById('save-error');
let savedRaw = null;
let storageBlocked = false;
let committing = false;
function showSaveError(message) {
  saveError.textContent = message;
  saveError.hidden = !message;
}
export function snapshot() {
  return { schemaVersion: SAVE_SCHEMA_VERSION, activeWorldId: activeWorld?.id ?? null, worlds: Array.from(worlds.values()) };
}
export function decodeSave(raw) {
  const data = JSON.parse(raw);
  if (!data || data.schemaVersion !== SAVE_SCHEMA_VERSION || !Array.isArray(data.worlds) ||
      !data.worlds.every(validWorld)) throw new Error('Invalid save');
  const ids = new Set(data.worlds.map(world => world.id));
  if (ids.size !== data.worlds.length ||
      (data.worlds.length === 0 ? data.activeWorldId !== null : !ids.has(data.activeWorldId))) {
    throw new Error('Invalid world selection');
  }
  return data;
}
export function initializeSave() {
  try {
    savedRaw = localStorage.getItem(SAVE_KEY);
    if (savedRaw !== null) restoreWorlds(decodeSave(savedRaw));
  } catch {
    storageBlocked = true;
    showSaveError('Saved data could not be read. Existing data has not been changed.');
  }
}
function blockStaleSave() {
  storageBlocked = true;
  showSaveError('Worlds changed in another tab. Refresh before making changes.');
}
// Save before accepting the action. A failed write restores the prior state.
// A Web Lock serializes writers in supported browsers; compare the snapshot
// inside the lock so a stale tab cannot silently overwrite a newer save.
export async function commitChange(change) {
  if (storageBlocked || committing) return false;
  committing = true;
  const write = () => {
    if (storageBlocked) return false;
    let before;
    try {
      if (localStorage.getItem(SAVE_KEY) !== savedRaw) { blockStaleSave(); return false; }
      before = JSON.stringify(snapshot());
      change();
      const next = JSON.stringify(snapshot());
      decodeSave(next);
      localStorage.setItem(SAVE_KEY, next);
      savedRaw = next;
      showSaveError('');
      return true;
    } catch {
      if (before !== undefined) restoreWorlds(decodeSave(before));
      showSaveError('Could not save. Your last change was not applied.');
      return false;
    }
  };
  try {
    if (typeof navigator.locks?.request === 'function') {
      return await navigator.locks.request(SAVE_KEY, {mode: 'exclusive'}, write);
    }
    // Older browsers: optimistic stale-snapshot check, not a cross-tab lock.
    return write();
  } catch {
    showSaveError('Could not save. Your last change was not applied.');
    return false;
  } finally { committing = false; }
}
window.addEventListener('storage', event => {
  if ((event.key === SAVE_KEY || event.key === null) && event.storageArea === localStorage &&
      localStorage.getItem(SAVE_KEY) !== savedRaw) blockStaleSave();
});
