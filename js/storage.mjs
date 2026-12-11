import { worlds, activeWorld, validWorld, restoreWorlds } from './worlds.mjs?v=0.9.15';
export const SAVE_KEY = 'topspin:worlds:v1';
const SAVE_SCHEMA_VERSION = 1;
let savedRaw = null, blocked = null, committing = false, lockDB = null;
const listeners = new Set();
const notice = document.getElementById('save-error');
const message = document.getElementById('save-error-message');
const retry = document.getElementById('retry-save');
export function saveStatus() { return {busy:committing, blocked}; }
export function subscribeSaveStatus(listener) { listeners.add(listener); return () => listeners.delete(listener); }
function notify() { for (const listener of listeners) listener(saveStatus()); }
function showSaveError(text, refresh = false) { message.textContent = text; notice.hidden = !text; retry.hidden = !refresh; }
retry.addEventListener('click', () => location.reload());
function block(reason,text) { blocked=reason; showSaveError(text,true); notify(); }
export function snapshot() {
  return {schemaVersion:SAVE_SCHEMA_VERSION,activeWorldId:activeWorld?.id ?? null,worlds:Array.from(worlds.values())};
}
export function decodeSave(raw) {
  const data=JSON.parse(raw);
  if (!data || data.schemaVersion!==SAVE_SCHEMA_VERSION || !Array.isArray(data.worlds) || !data.worlds.every(validWorld)) throw Error('Invalid save');
  const ids=new Set(data.worlds.map(w=>w.id));
  if (ids.size!==data.worlds.length || (ids.size===0 ? data.activeWorldId!==null : !ids.has(data.activeWorldId))) throw Error('Invalid world selection');
  return data;
}
function recoverReadableWorlds(raw) {
  try {
    const data=JSON.parse(raw);
    if(data?.schemaVersion!==SAVE_SCHEMA_VERSION || !Array.isArray(data.worlds)) return;
    const counts=new Map();
    for(const w of data.worlds) if(typeof w?.id==='string') counts.set(w.id,(counts.get(w.id)||0)+1);
    const readable=data.worlds.filter(w=>validWorld(w)&&counts.get(w.id)===1);
    const selected=readable.find(w=>w.id===data.activeWorldId)||readable.at(-1);
    restoreWorlds({worlds:readable,activeWorldId:selected?.id??null});
  } catch { /* Never rewrite damaged JSON or unknown schemas. */ }
}
export function initializeSave() {
  try {
    savedRaw=localStorage.getItem(SAVE_KEY);
    if(savedRaw!==null) restoreWorlds(decodeSave(savedRaw));
  } catch {
    recoverReadableWorlds(savedRaw);
    block('corrupt','Saved data could not be read completely. Original data preserved; changes are disabled.');
  }
}
function blockStaleSave() { block('stale','Worlds changed in another tab. Refresh before making changes.'); }
// All writers use the same IDB transaction lock, even if Web Locks differ.
// Only a lock object store is created; world data remains in localStorage.
function openLock() {
  if(lockDB) return Promise.resolve(lockDB);
  return new Promise((resolve,reject)=>{
    if(typeof indexedDB==='undefined') { reject(Error('Safe locking unavailable')); return; }
    const req=indexedDB.open('topspin-write-lock',1);
    req.onupgradeneeded=()=>{req.result.createObjectStore('lock');};
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(Error('Lock unavailable'));
    req.onsuccess=()=>{lockDB=req.result; lockDB.onversionchange=()=>{lockDB.close();lockDB=null;};resolve(lockDB);};
  });
}
async function withLock(write) {
  const db=await openLock();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('lock','readwrite');
    let result=false;
    const req=tx.objectStore('lock').get('gate');
    req.onsuccess=()=>{result=write();};
    tx.oncomplete=()=>resolve(result);
    tx.onabort=tx.onerror=()=>result?resolve(true):reject(tx.error||Error('Lock failed'));
  });
}
export async function commitChange(change) {
  if(blocked||committing) return false;
  committing=true; notify();
  const write=()=>{
    if(blocked) return false;
    let before;
    try {
      if(localStorage.getItem(SAVE_KEY)!==savedRaw){blockStaleSave();return false;}
      before=JSON.stringify(snapshot());change();
      const next=JSON.stringify(snapshot());decodeSave(next);
      localStorage.setItem(SAVE_KEY,next);savedRaw=next;showSaveError('');return true;
    } catch {
      if(before!==undefined) restoreWorlds(decodeSave(before));
      showSaveError('Could not save. Your last change was not applied.');return false;
    }
  };
  try {
    const guarded=()=>withLock(write);
    if(typeof navigator.locks?.request==='function') return await navigator.locks.request(SAVE_KEY,{mode:'exclusive'},guarded);
    return await guarded();
  } catch {block('lock','Safe saving is unavailable in this browser. Refresh to retry.');return false;}
  finally {committing=false;notify();}
}
window.addEventListener('storage',event=>{
  try {
    if((event.key===SAVE_KEY||event.key===null)&&event.storageArea===localStorage&&localStorage.getItem(SAVE_KEY)!==savedRaw) blockStaleSave();
  } catch {block('storage','Browser storage is unavailable. Refresh to retry.');}
});
