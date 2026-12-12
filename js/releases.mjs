import { dateForDay } from './calendar.mjs?v=0.9.46';
import { testArtists, testSongPool } from './test-catalog.mjs?v=0.9.46';

// This release model is deliberately temporary and isolated from artist identity.
// Stable world-ID-derived randomness is saved; replay provides deterministic legacy migration.
export const RELEASE_MODEL_VERSION=1;
const LAST_POSSIBLE_RELEASE_DAY=1+19*35;
function releaseSeed(worldId){
  let h=2166136261;
  for(const char of worldId)h=Math.imul(h^char.charCodeAt(0),16777619)>>>0;
  return h;
}
function drawReleaseInt(state,n){
  // Rejection sampling avoids modulo bias. State advances only for actual draws.
  const limit=4294967296-(4294967296%n);
  let value;
  do{state.rngState=(Math.imul(state.rngState,1664525)+1013904223)>>>0;value=state.rngState;}while(value>=limit);
  return value%n;
}
export function createReleaseSimulation(worldId){
  const artists=testArtists();
  return {modelVersion:RELEASE_MODEL_VERSION,rngState:releaseSeed(worldId),artists,songs:[],
    nextReleaseDays:Object.fromEntries(artists.map(a=>[a.id,1]))};
}
export function processReleaseDay(state,day){
  if(day<1||(day-1)%7!==0||day>LAST_POSSIBLE_RELEASE_DAY)return;
  for(const artist of state.artists){
    if(state.nextReleaseDays[artist.id]!==day)continue;
    const used=new Set(state.songs.filter(s=>s.primaryArtistId===artist.id).map(s=>s.title));
    const remaining=testSongPool(artist.id).filter(title=>!used.has(title));
    if(!remaining.length)throw Error('Release pool exhausted before schedule ended');
    const title=remaining[drawReleaseInt(state,remaining.length)];
    state.songs.push({id:String(state.songs.length+1).padStart(4,'0'),title,primaryArtistId:artist.id,releaseDate:dateForDay(day).toISOString().slice(0,10)});
    state.nextReleaseDays[artist.id]=remaining.length===1?null:day+7*(1+drawReleaseInt(state,5));
  }
}
export function replayReleaseSimulation(worldId,completedDays){
  const state=createReleaseSimulation(worldId);
  for(let day=1;day<=Math.min(completedDays,LAST_POSSIBLE_RELEASE_DAY);day+=7)processReleaseDay(state,day);
  return state;
}
// JSON objects have no semantic key order. Compare exact own fields and values,
// including array order, without accepting unexpected or missing fields.
function equalReleaseData(actual,expected){
  if(actual===expected)return true;
  if(actual===null||expected===null||typeof actual!=='object'||typeof expected!=='object')return false;
  if(Array.isArray(actual)!==Array.isArray(expected))return false;
  if(Array.isArray(expected)&&actual.length!==expected.length)return false;
  const keys=Object.keys(expected);
  if(Object.keys(actual).length!==keys.length)return false;
  return keys.every(key=>Object.prototype.hasOwnProperty.call(actual,key)&&equalReleaseData(actual[key],expected[key]));
}
// Only version-1 test releases are accepted by this validator. Replay is bounded
// by 96 Tuesdays, regardless of the world's calendar age.
export function validReleaseSimulation(state,worldId,completedDays){
  if(!state||state.modelVersion!==RELEASE_MODEL_VERSION||!Array.isArray(state.artists)||state.artists.length!==10||!Array.isArray(state.songs)||state.songs.length>200)return false;
  try{return equalReleaseData(state,replayReleaseSimulation(worldId,completedDays));}catch{return false;}
}
