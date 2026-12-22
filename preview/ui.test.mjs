// Dependency-free UI route and action smoke tests with a minimal DOM/IndexedDB adapter.
// Real browser test is separate; this tests render and persistence control flow only.
import test from 'node:test';import assert from 'node:assert/strict';import {createWorld,advance} from './engine.mjs';
class Element{
 constructor(){this.handlers={};this.children=[];this.hidden=false;this._inner='';this.value='';this.textContent='';this.dataset={}}
 set innerHTML(s){this._inner=s}get innerHTML(){return this._inner}
 addEventListener(n,fn){this.handlers[n]=fn}
 append(e){this.children.push(e)}remove(){this.removed=true}
 querySelector(q){return this.children.find(c=>c.q===q)||(()=>{let e=new Element();e.q=q;this.children.push(e);return e})()}
 focus(){}setSelectionRange(){}showModal(){}click(){}
}
const els=new Map();function element(key){if(!els.has(key))els.set(key,new Element());return els.get(key)}
globalThis.document={querySelector:element,createElement:()=>new Element(),body:new Element()};
const handlers={};globalThis.window={addEventListener:(n,f)=>handlers[n]=f,scrollTo:()=>{}};let h='#menu';
globalThis.location={get hash(){return h},set hash(v){h=v.startsWith('#')?v:'#'+v;queueMicrotask(()=>handlers.hashchange?.())}};
const stores={worlds:new Map(),meta:new Map()};
const clone=structuredClone;
function makeDB(){return{transaction(names,mode){let pending=0,ended=false,scheduled=false;const tx={error:null,abort(){ended=true;tx.onabort?.()},objectStore(name){return{get(key){return request(()=>clone(stores[name].get(key)))},getAll(){return request(()=>clone([...stores[name].values()]))},put(v){stores[name].set(v.id,clone(v));return request(()=>v.id)},delete(id){stores[name].delete(id);return request(()=>undefined)}}}};function finish(){if(!pending&&!ended&&!scheduled){scheduled=true;setImmediate(()=>{scheduled=false;if(!pending&&!ended){ended=true;tx.oncomplete?.()}})}}function request(fn){pending++;const r={};queueMicrotask(()=>{if(ended)return;try{r.result=fn();r.onsuccess?.()}catch(e){r.error=e;tx.error=e;r.onerror?.()}finally{pending--;finish()}});return r}return tx}}}
globalThis.indexedDB={open(){const r={result:makeDB()};queueMicrotask(()=>r.onsuccess?.());return r}};
const world=createWorld('UI test',100,'UI test');advance(world,365);stores.worlds.set(world.id,world);stores.meta.set(world.id,{id:world.id,name:world.name,day:world.day,size:100,rev:0,modified:Date.now()});
await import('./app.mjs');
const app=element('#app');
const flush=()=>new Promise(r=>setImmediate(r));
async function route(r){location.hash=r;await flush()}
async function click(action,data={}){await app.handlers.click({target:{closest:q=>q==='[data-act]'?{dataset:{act:action,...data},disabled:false}:null}});await flush()}
test('menu, persisted world, home, every major route, historical controls, advance and save',async()=>{
 assert.match(app.innerHTML,/V0.9.51/);assert.match(app.innerHTML,/Continue/);
 await click('continue');assert.match(app.innerHTML,/UI test/);assert.match(app.innerHTML,/Top Songs/);
 for(const [r,expected] of [['charts','Top Songs 100'],['artists','Artists'],['songs','Songs'],['albums','Albums'],['records','Records'],['awards','Awards'],['industry','Industry'],['settings','Settings'],['artist/0','Discography'],['song/0','Chart trajectory'],['album/0','Tracklist']]){
 await route(r);assert(app.innerHTML.includes(expected),r+' missing '+expected);
 }
 await route('charts');await click('kind',{kind:'albums'});assert.match(app.innerHTML,/Top Albums 100/);
 await click('week',{delta:'-1'});assert.match(app.innerHTML,/value="51"/);
 await click('latest');assert.match(app.innerHTML,/value="52"/);
 await click('advance',{days:'7'});assert.equal(stores.worlds.get(world.id).day,372);assert.equal(stores.worlds.get(world.id).charts.length,53);
 await click('menu');assert.match(app.innerHTML,/New World/);
 await click('continue');assert.match(app.innerHTML,/Jan 7, 1902/);
});
test('directory search and artist/album route errors handled',async()=>{await route('artists');app.handlers.change({target:{id:'sort',value:'pop'}});assert.match(app.innerHTML,/Popularity/);await route('artist/99999');assert.match(app.innerHTML,/Artist not found/);await route('album/99999');assert.match(app.innerHTML,/Release not found/)});
test('stale-tab save rejected without advancing persisted version',async()=>{await route('home');const before=stores.worlds.get(world.id).day;stores.meta.get(world.id).rev+=1;await click('advance',{days:'7'});assert.equal(stores.worlds.get(world.id).day,before);assert.match(element('#toast').textContent,/another tab/)});
