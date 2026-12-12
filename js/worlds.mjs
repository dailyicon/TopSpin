import { createCalendar, validCalendar, advanceCalendar, dateFormatter, dateForDay } from './calendar.mjs?v=0.9.47';

import { createReleaseSimulation, processReleaseDay, replayReleaseSimulation, validReleaseSimulation } from './releases.mjs?v=0.9.47';

// World identity and the in-memory collection. Storage commits changes separately.
const WORLD_SCHEMA_VERSION = 2;
// Keep the original name rules for reading existing schema-v1 saves.
function normalizeStoredWorldName(value) {
  if (typeof value !== 'string') throw new TypeError('Invalid world name');
  const name = value.trim();
  if (!name || Array.from(name).length > 80 || /[\u0000-\u001f\u007f]/.test(name)) {
    throw new RangeError('World name must contain 1–80 characters');
  }
  return name;
}
export function normalizeWorldName(value) {
  const name = normalizeStoredWorldName(value);
  // Check visibility without stripping legitimate script or emoji joiners.
  const visible = name.replace(/[\p{Default_Ignorable_Code_Point}\u2800]/gu, '');
  if (!/[\p{L}\p{N}\p{P}\p{S}]/u.test(visible)) {
    throw new RangeError('World name must contain a visible character');
  }
  return name;
}
function generateWorldId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20);
}
function nameKey(name) { return name.normalize('NFKC').toLowerCase(); }
export function worldNameAvailable(name, exceptId = null) {
  const key = nameKey(normalizeStoredWorldName(name));
  return !Array.from(worlds.values()).some(w => w.id !== exceptId && nameKey(w.name) === key);
}
export function worldNameDuplicated(world) { return !worldNameAvailable(world.name,world.id); }
export function createWorld(name = 'My World') {
  const id=generateWorldId();
  return {
    schemaVersion: WORLD_SCHEMA_VERSION,
    id,
    name: normalizeWorldName(name),
    createdAt: new Date().toISOString(),
    calendar: createCalendar(),
    simulation: createReleaseSimulation(id)
  };
}
export function validWorld(world) {
  if (!world || typeof world !== 'object' || ![1,WORLD_SCHEMA_VERSION].includes(world.schemaVersion) ||
      typeof world.id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(world.id) ||
      typeof world.createdAt !== 'string' || !Number.isFinite(Date.parse(world.createdAt)) ||
      !validCalendar(world.calendar)) return false;
  if(world.schemaVersion===1 ? Object.prototype.hasOwnProperty.call(world,'simulation') : !validReleaseSimulation(world.simulation,world.id,world.calendar.completedDays))return false;
  try {
    return new Date(world.createdAt).toISOString() === world.createdAt &&
      normalizeStoredWorldName(world.name) === world.name;
  } catch { return false; }
}
export function worldPhase(world) {
  return world.calendar.completedDays === 0 ? 'pre-launch' : 'active';
}
export const worlds = new Map();
export let activeWorld = null;
export function addWorld(name) {
  if (!worldNameAvailable(name)) throw new Error('World name already exists');
  const world = createWorld(name);
  if (worlds.has(world.id)) throw new Error('Duplicate world ID');
  worlds.set(world.id, world);
  return world;
}
export function selectWorld(id) {
  const world = worlds.get(id);
  if (!validWorld(world)) return false;
  activeWorld = world;
  return true;
}
export function renameWorld(id, name) {
  const world = worlds.get(id);
  if (!validWorld(world)) return false;
  const normalized = normalizeWorldName(name);
  if (normalized !== world.name && !worldNameAvailable(normalized,id)) throw new Error('World name already exists');
  world.name = normalized;
  return true;
}
export function deleteWorld(id) {
  if (!worlds.has(id)) return false;
  worlds.delete(id);
  if (activeWorld?.id === id) {
    activeWorld = Array.from(worlds.values()).at(-1) || null;
  }
  return true;
}
export function worldDate(world) {
  const day = world.calendar.completedDays;
  return day === 0 ? 'Pre-Launch' : dateFormatter.format(dateForDay(day));
}
export function advanceWorld(world, days) {
  if (!validWorld(world)) throw new TypeError('Invalid world');
  // Stage both calendar and music together; storage commits or rolls back the whole world.
  const calendar={...world.calendar};
  const simulation=world.schemaVersion===1?replayReleaseSimulation(world.id,calendar.completedDays):JSON.parse(JSON.stringify(world.simulation));
  advanceCalendar(calendar,days,day=>processReleaseDay(simulation,day));
  world.calendar=calendar;
  world.simulation=simulation;
  world.schemaVersion=WORLD_SCHEMA_VERSION;
}

export function restoreWorlds(data) {
  worlds.clear();
  for (const world of data.worlds) {
    // Preserve old calendar/name/ID; populate test releases from Jan 1 on load.
    // Migration is deterministic and persisted only on the next successful save.
    const migrated=world.schemaVersion===1?{...world,schemaVersion:WORLD_SCHEMA_VERSION,simulation:replayReleaseSimulation(world.id,world.calendar.completedDays)}:world;
    // Retire the temporary V0.9.41 points model marker. No song or calendar
    // data is removed. Original stored bytes remain until a successful save.
    const {pointsModelVersion: retiredPointsModel, ...retained}=migrated;
    worlds.set(retained.id,retained);
  }
  activeWorld = data.activeWorldId === null ? null : worlds.get(data.activeWorldId);
}
