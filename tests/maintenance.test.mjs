import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL('../'+p, import.meta.url), 'utf8');
const html=read('index.html'),css=read('styles.css');
const modules=['calendar','test-catalog','releases','worlds','storage','chart-dates','catalog-view','app'];
const strip=s=>s.replace(/^import .*;\n/gm,'').replace(/^export /gm,'');
const source=modules.map(m=>strip(read('js/'+m+'.mjs'))).join('\n');
// Exercise production code with DOM and storage stubs, not a real browser.
function element(tag=''){
  return {tag,dataset:{},attrs:{},children:[],textContent:'',value:'',hidden:true,disabled:false,handlers:{},
    addEventListener(k,f){(this.handlers[k]??=[]).push(f);},
    async fire(k,e={}){for(const f of this.handlers[k]??[])await f({preventDefault(){},...e});},
    focus(){},select(){},reset(){},querySelector(){return this;},click(){return this.fire('click');},
    getBoundingClientRect(){return {height:64};},getAttribute(k){return this.attrs[k];},
    setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},
    append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;}
  };
}
function lockMock(){
  let queue=Promise.resolve();
  return {open(){const req={};Promise.resolve().then(()=>{
    req.result={close(){},transaction(){
      const tx={},request={};
      queue=queue.then(()=>{try{request.onsuccess();tx.oncomplete();}catch(e){tx.error=e;tx.onerror?.();}});
      tx.objectStore=()=>({get:()=>request});return tx;
    }};req.onsuccess();
  });return req;}};
}
function backing(raw=null){return {raw,writes:0,fail:false,getItem(){return this.raw;},setItem(k,v){if(this.fail)throw Error('quota');this.raw=v;this.writes++;}};}
let uid=0;
function boot(hash='#menu',store=backing(),db=lockMock()){
  const nodes=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],element()]));
  const ctrl=element(),head=element(),shell=element(),menu=element(),content=element(),heading=element(),root=element();root.style={setProperty(){}};
  const links=['home','charts','artists','songs','albums','records','settings'].map(k=>({...element(),attrs:{href:'#'+k}}));
  const screens=['menu','new-world','load-world','menu-settings'].map(k=>({...element(),dataset:{menu:k}}));
  const doc={documentElement:root,title:'Top Spin',querySelector(s){return {'.time-controls':ctrl,'.site-header':head,'.site-shell':shell,'.menu-view':menu,'.page-content':content,'.page-heading':heading}[s];},querySelectorAll(s){return s==='.menu-screen'?screens:links;},getElementById(k){return nodes[k];},createElement:element,createElementNS(ns,tag){return element(tag);}};
  const loc={hash,reload(){}},win={scrollTo(){},addEventListener(){},confirm(){return true;}},history={replaceState(a,b,h){loc.hash=h;}};
  const crypto={randomUUID(){return '00000000-0000-4000-8000-'+String(++uid).padStart(12,'0');}};
  const api=new Function('document','location','window','history','crypto','localStorage','navigator','indexedDB',source+'\nreturn {renderPage,active:()=>activeWorld,worlds,normalizeWorldName,validWorld,worldNameDuplicated,saveStatus,decodeSave,commitChange,addWorld,renameWorld,selectWorld,advanceWorld,createCalendar,advanceCalendar,chartDateValue,chartDayFromDate,createChartBrowseState};')(doc,loc,win,history,crypto,store,{},db);
  return {...api,nodes,loc,store,heading,links,content,route(k){loc.hash='#'+k;api.renderPage(true);}};
}
const id='00000000-0000-4000-8000-999999999999';
const legacy=(name,days=0)=>({schemaVersion:1,activeWorldId:id,worlds:[{schemaVersion:1,id,name,createdAt:'2026-01-01T00:00:00.000Z',calendar:{completedDays:days,latestChartDay:Math.floor(days/7)*7||null}}]});
test('invisible new names rejected; legitimate Unicode preserved',()=>{
  const a=boot();
  for(const name of [' ','\u200b','\u200d','\u2060','\u202e','\u2800','\u3164','\u115f','\ufe0f','\u0301',' \u200b\u2800 ']){
    assert.throws(()=>a.normalizeWorldName(name));assert.throws(()=>a.addWorld(name));
  }
  for(const name of ['Alpha','世界','العالم','👩‍🎤','🎵','Café','123','A\u200dB','!'])assert.equal(a.normalizeWorldName(' '+name+' '),name);
  const w=a.addWorld('Alpha');assert.throws(()=>a.renameWorld(w.id,'\u200b'));assert.equal(w.name,'Alpha');assert.throws(()=>a.addWorld('ＡＬＰＨＡ'));
});
test('legacy invisible names remain readable, writable and renameable',async()=>{
  const store=backing(JSON.stringify(legacy('\u200b',14))),a=boot('#load-world',store);
  assert.equal(a.saveStatus().blocked,null);assert.equal(a.active().name,'\u200b');assert.equal(a.worldNameDuplicated(a.active()),false);
  assert.equal(await a.commitChange(()=>a.advanceWorld(a.active(),1)),true);
  assert.equal(await a.commitChange(()=>a.renameWorld(id,'Recovered world')),true);
  assert.equal(boot('#home',store).active().name,'Recovered world');assert.equal(boot('#home',store).active().calendar.completedDays,15);
});
test('sidebar hover excludes both active page and active parent',()=>{
  const selector=css.match(/\.rail-item:hover[^{]+\{/)[0];
  assert.ok(selector.includes(':not([aria-current="page"])'));assert.ok(selector.includes(':not([aria-current="location"])'));
  assert.match(css,/\.rail-item\[aria-current="location"\]\s*\{[^}]*background:\s*var\(--cream\)/);
});
test('asset versions match displayed release',()=>{
  const version=html.match(/class="menu-version">V([^<]+)/)[1];
  assert.ok(html.includes('class="version">V'+version+'<'));
  for(const m of html.matchAll(/\?v=([\d.]+)/g))assert.equal(m[1],version);
  for(const mod of modules)for(const m of read('js/'+mod+'.mjs').matchAll(/from '\.\/[^']+\?v=([\d.]+)'/g))assert.equal(m[1],version);
});
test('calendar milestones and historical browsing remain independent',()=>{
  const a=boot(),w={id:'a',calendar:a.createCalendar()},b=a.createChartBrowseState();
  a.advanceCalendar(w.calendar,35);assert.equal(a.chartDateValue(b.sync(w).selected),'1901-02-04');
  b.choose(w,9);assert.equal(b.sync(w).selected,7);a.advanceCalendar(w.calendar,7);assert.equal(b.sync(w).selected,7);
  assert.equal(b.latest(w).selected,42);assert.equal(a.chartDayFromDate('1901-01-13',42),7);assert.equal(a.chartDayFromDate('1901-02-29',42),null);
  assert.equal(b.sync({id:'b',calendar:a.createCalendar()}).selected,null);
});
test('save rollback, rapid clicks, concurrent tabs and corruption',async()=>{
  const store=backing(JSON.stringify(legacy('Alpha',14))),a=boot('#home',store),x=a.nodes;
  store.fail=true;await x['advance-day'].fire('click');assert.equal(a.active().calendar.completedDays,14);assert.equal(store.writes,0);
  store.fail=false;await Promise.all(Array.from({length:20},()=>x['advance-week'].fire('click')));assert.equal(a.active().calendar.completedDays,21);
  const db=lockMock(),shared=backing(store.raw),b=boot('#home',shared,db),c=boot('#home',shared,db);
  await Promise.all([b.nodes['advance-week'].fire('click'),c.nodes['advance-week'].fire('click')]);assert.equal(shared.writes,1);assert.ok([b.saveStatus().blocked,c.saveStatus().blocked].includes('stale'));
  const bad=backing('{bad'),d=boot('#home',bad);assert.equal(d.saveStatus().blocked,'corrupt');assert.equal(bad.raw,'{bad');assert.equal(bad.writes,0);
  const e=boot('#home',backing(store.raw),null);await e.nodes['advance-day'].fire('click');assert.equal(e.saveStatus().blocked,'lock');assert.equal(e.store.writes,0);
});
test('world creation, selection, renaming and deletion via controls',async()=>{
  const a=boot(),x=a.nodes;
  const create=async name=>{a.route('new-world');x['world-name'].value=name;await x['new-world-form'].fire('submit');};
  await create('Alpha');assert.equal(a.active().name,'Alpha');await x['begin-simulation'].fire('click');assert.equal(a.active().calendar.completedDays,1);
  await create('\u200b');assert.equal(a.worlds.size,1);assert.equal(x['world-form-error'].hidden,false);
  await create('Beta');assert.equal(a.active().name,'Beta');assert.equal(a.active().calendar.completedDays,0);
  a.route('load-world');const row=x['world-list'].children.find(r=>r.children[0].children[1].children[0].textContent==='Beta');
  await row.children[1].children[0].fire('click');const form=row.children[0];form.children[0].value='\u200b';await form.fire('submit');assert.equal(a.active().name,'Beta');
  form.children[0].value='Gamma';await form.fire('submit');assert.equal(a.active().name,'Gamma');
  const alpha=x['world-list'].children.find(r=>r.children[0].children[1].children[0].textContent==='Alpha');
  await alpha.children[0].fire('click');assert.equal(a.active().name,'Alpha');assert.equal(a.active().calendar.completedDays,1);
  a.route('load-world');const gamma=x['world-list'].children.find(r=>r.children[0].children[1].children[0].textContent==='Gamma');await gamma.children[1].children[1].fire('click');assert.equal(a.worlds.size,1);assert.equal(boot('#home',a.store).active().name,'Alpha');
});

test('viewport scrollbar is hidden without locking page scrolling',()=>{
  assert.match(css,/html\s*\{\s*scrollbar-width:\s*none;\s*\}/);
  assert.match(css,/html::-webkit-scrollbar\s*\{\s*display:\s*none;\s*\}/);
  assert.ok(!/html\s*\{[^}]*overflow(?:-y)?:\s*hidden/.test(css));
});

test('Outfit replaces the old body font while Lilita One remains the heading font',()=>{
  assert.match(html,/family=Outfit:wght@400;500;600;700/);
  assert.match(html,/family=Lilita\+One/);
  assert.match(css,/--font-body:\s*'Outfit', Arial, sans-serif;/);
  assert.match(css,/--font-heading:\s*'Lilita One', Impact, sans-serif;/);
  assert.ok(!/Barlow(?:\+| )Condensed/.test(html+css));
});


test('shell retains navigation and calendar with no fictional chart UI',async()=>{
  const a=boot('#home',backing(JSON.stringify(legacy('Alpha',35))));
  for(const [route,label] of [['home','Home'],['charts','Charts'],['artists','Artists'],['songs','Songs'],['albums','Albums'],['records','Records'],['settings','Settings']]){
    a.route(route);assert.equal(a.heading.textContent,label);assert.equal(a.loc.hash,'#'+route);
    assert.equal(a.links.find(l=>l.attrs.href==='#'+route).attrs['aria-current'],'page');
  }
  for(const [route,dest] of [['top-songs','charts'],['top-albums','charts'],['hot-100','charts'],['hot-200','charts'],['artist/Unknown','artists'],['song/ABBA/Test','songs'],['album/ABBA/Test','albums']]){
    a.route(route);assert.equal(a.loc.hash,'#'+dest);
  }
  assert.match(html,/<div class="page-content" data-width="standard"><\/div>/);
  assert.ok(!/id="(?:sample-chart|artist-directory|song-directory|album-directory|song-chart-history|chart-directory)"/.test(html));
  assert.ok(!/sample-charts|song-history|renderSampleChart|renderSampleDirectory/.test(read('js/app.mjs')));
  assert.equal(a.store.writes,0);assert.equal(a.active().calendar.completedDays,35);
  a.route('charts');await a.nodes['advance-week'].fire('click');assert.equal(a.active().calendar.completedDays,42);assert.equal(a.store.writes,1);
});

test('new world starts with ten artists and no songs; launch and weekly advance persist real test releases',async()=>{
  const a=boot(),x=a.nodes;
  a.route('new-world');x['world-name'].value='Release test';await x['new-world-form'].fire('submit');
  a.route('artists');assert.equal(a.active().simulation.artists.length,10);assert.equal(a.content.children[0].children.length,10);
  a.route('songs');assert.equal(a.content.children.length,0);
  await x['begin-simulation'].fire('click');assert.equal(a.active().simulation.songs.length,10);
  assert.equal(a.content.children[0].children.length,10);
  assert.ok(a.active().simulation.songs.every(s=>s.releaseDate==='1901-01-01'));
  const first=JSON.stringify(a.active().simulation),raw=a.store.raw;
  const reloaded=boot('#songs',backing(raw));assert.equal(JSON.stringify(reloaded.active().simulation),first);
  a.store.fail=true;await x['advance-week'].fire('click');assert.equal(a.active().calendar.completedDays,1);assert.equal(JSON.stringify(a.active().simulation),first);
  a.store.fail=false;await x['advance-week'].fire('click');assert.equal(a.active().calendar.completedDays,8);
  assert.deepEqual(a.active().simulation,boot('#songs',a.store).active().simulation);
  a.route('albums');assert.equal(a.content.children.length,0);a.route('charts');assert.equal(a.content.children.length,0);
});
test('legacy worlds receive deterministic test history without resetting date or writing on load',async()=>{
  const raw=JSON.stringify(legacy('Old',35)),s=backing(raw),a=boot('#songs',s),b=boot('#songs',backing(raw));
  assert.equal(s.raw,raw);assert.equal(s.writes,0);assert.equal(a.active().schemaVersion,2);assert.equal(a.active().calendar.completedDays,35);
  assert.deepEqual(a.active().simulation,b.active().simulation);
  assert.equal(a.active().simulation.songs.filter(s=>s.releaseDate==='1901-01-01').length,10);
  assert.ok(a.active().simulation.songs.every(s=>s.releaseDate<='1901-02-04'));
  await a.nodes['advance-day'].fire('click');assert.equal(a.active().calendar.completedDays,36);assert.equal(s.writes,1);
  assert.equal(boot('#songs',s).saveStatus().blocked,null);
  const damaged=JSON.parse(s.raw);damaged.worlds[0].simulation.songs[0].title='Not in pool';
  const bad=backing(JSON.stringify(damaged)),c=boot('#home',bad);assert.equal(c.saveStatus().blocked,'corrupt');assert.equal(bad.writes,0);
});

test('artist and song grids display actual identities without internal metadata',async()=>{
  const a=boot('#artists',backing(JSON.stringify(legacy('View test',0))));
  const artists=[...a.active().simulation.artists].sort((x,y)=>x.name.localeCompare(y.name,'en-US'));
  const grid=a.content.children[0];assert.equal(grid.className,'catalog-directory');
  assert.equal(grid.children.length,10);
  for(let i=0;i<artists.length;i++){
    const artist=artists[i],link=grid.children[i].children[0];
    assert.equal(link.children[0].children[0].textContent,artist.name);
    assert.equal(link.children[1].textContent,artist.name);
    assert.equal(link.children.length,2);
    a.route(link.attrs.href.slice(1));assert.equal(a.heading.textContent,artist.name);
    assert.equal(a.nodes['artist-profile-cover'].hidden,false);
    assert.equal(a.nodes['artist-profile-cover'].children[0].textContent,artist.name);
    assert.equal(a.links.find(l=>l.attrs.href==='#artists').attrs['aria-current'],'location');
    assert.equal(a.content.children.length,1);
  }
  a.route('songs');assert.equal(a.nodes['artist-profile-cover'].hidden,true);
  await a.nodes['begin-simulation'].fire('click');
  const songGrid=a.content.children[0];
  assert.equal(songGrid.className,'catalog-directory');
  assert.equal(songGrid.children.length,10);
  const released=[...a.active().simulation.songs].sort((x,y)=>x.title.localeCompare(y.title,'en-US')||a.active().simulation.artists.find(z=>z.id===x.primaryArtistId).name.localeCompare(a.active().simulation.artists.find(z=>z.id===y.primaryArtistId).name,'en-US'));
  for(let i=0;i<released.length;i++){
    const song=released[i],artist=a.active().simulation.artists.find(z=>z.id===song.primaryArtistId),tile=songGrid.children[i],link=tile.children[0];
    assert.equal(tile.children.length,2);
    assert.equal(link.children[0].children[0].textContent,song.title);
    assert.equal(link.children[1].textContent,song.title);
    assert.equal(tile.children[1].textContent,artist.name);
    assert.equal(tile.children[1].attrs.href,'#artist/'+encodeURIComponent(artist.name));
    a.route(link.attrs.href.slice(1));assert.equal(a.heading.textContent,song.title);
    assert.equal(a.nodes['artist-profile-cover'].hidden,false);
    assert.equal(a.content.children[0].textContent,artist.name);
    assert.equal(a.links.find(l=>l.attrs.href==='#songs').attrs['aria-current'],'location');
  }
  a.route('artist/ABBA');
  const discography=a.content.children[1];
  assert.equal(discography.className,'catalog-directory discography-grid');
  assert.equal(discography.children.length,1);
  assert.equal(discography.children[0].children.length,1);
  assert.equal(discography.children[0].children[0].children[1].textContent,a.active().simulation.songs.find(s=>s.primaryArtistId==='0007').title);
  assert.ok(!css.includes('.test-catalog-table'));
  assert.equal(a.active().simulation.artists[0].id,'0001');
  assert.equal(a.active().simulation.artists[0].genderComposition,'Female');
  assert.equal(a.active().simulation.artists[0].memberCount,1);
  assert.equal(a.active().simulation.artists[0].type,'Solo');
  assert.equal(a.active().simulation.songs[0].id,'0001');
});

test('placeholder artwork shrinks the entire name instead of splitting long words',()=>{
  const module=strip(read('js/catalog-view.mjs'));
  const makeFit=new Function('document',module+'\nreturn fitPlaceholderCovers;');
  // Geometry mock: 100px square, 84px text area; words measured at
  // 0.6em per character, wrapped only at spaces.
  for(const name of ['Madonna','One Direction','Michael Jackson','A Very Long Artist Name']){
    const text={style:{fontSize:'24px'},getBoundingClientRect(){
      const px=parseFloat(this.style.fontSize),words=name.split(' '),lineWidths=[];
      let line=0;
      for(const word of words){
        const w=word.length*px*.6;
        if(line&&line+px*.6+w>84){lineWidths.push(line);line=w;}else line+=line?px*.6+w:w;
      }
      lineWidths.push(line);return {width:84,height:lineWidths.length*px*1.04,inkWidth:Math.max(...lineWidths)};
    }};
    const cover={clientWidth:100,clientHeight:100,querySelector(){return text;}};
    const document={createRange(){return {selectNodeContents(){},getBoundingClientRect(){return {width:text.getBoundingClientRect().inkWidth};}};}};
    makeFit(document)({querySelectorAll(){return [cover];}});
    const px=parseFloat(text.style.fontSize),box=text.getBoundingClientRect();
    assert.ok(box.inkWidth<=84.01);assert.ok(box.height<=84);assert.ok(px<=24);
    if(name==='Madonna'||name==='One Direction')assert.ok(px<24);
    if(px<24){text.style.fontSize=(px+.1)+'px';const next=text.getBoundingClientRect();assert.ok(next.inkWidth>84.01||next.height>84);}
  }
  const rule=css.match(/\.placeholder-cover-text\s*\{[^}]*\}/)[0];
  assert.match(rule,/overflow-wrap:\s*normal/);
  assert.match(rule,/word-break:\s*normal/);
  assert.match(rule,/hyphens:\s*none/);
  assert.match(rule,/text-align:\s*center/);
});

test('retiring the temporary scoring experiment preserves existing release saves and removes chart UI',async()=>{
  const a=boot('#songs',backing(JSON.stringify(legacy('Chart experiment',210))));
  const prior=JSON.parse(JSON.stringify(a.active()));
  const v41={...prior,pointsModelVersion:1};
  const raw=JSON.stringify({schemaVersion:1,activeWorldId:v41.id,worlds:[v41]});
  const store=backing(raw),b=boot('#songs',store);
  assert.equal(b.saveStatus().blocked,null);
  assert.deepEqual(b.active(),prior);
  assert.equal(store.raw,raw);assert.equal(store.writes,0);
  b.route('charts');assert.equal(b.content.children.length,0);
  for(const route of ['top-songs','hot-100']){b.route(route);assert.equal(b.loc.hash,'#charts');assert.equal(b.content.children.length,0);}
  b.route('songs');assert.equal(b.content.children[0].children.length,prior.simulation.songs.length);
  b.route('artist/ABBA');assert.equal(b.heading.textContent,'ABBA');
  a.route('songs');b.route('songs');
  await a.nodes['advance-week'].fire('click');await b.nodes['advance-week'].fire('click');
  assert.deepEqual(a.active(),b.active());
  assert.ok(!Object.prototype.hasOwnProperty.call(JSON.parse(store.raw).worlds[0],'pointsModelVersion'));
  assert.ok(!/weekly-points|chart-view|renderTopSongs|pointsHistory/.test(read('js/app.mjs')));
  assert.ok(!css.includes('.sample-chart-table'));
});

test('artist discography song tiles inherit the main catalog sizing at every viewport width',()=>{
  const rule=css.match(/\.catalog-directory\s*\{[^}]*\}/)[0];
  assert.match(rule,/grid-template-columns:\s*repeat\(auto-fill,\s*minmax\(0,\s*120px\)\)/);
  assert.match(rule,/gap:\s*20px 14px/);
  const overrides=[...css.matchAll(/\.discography-grid\s*\{([^}]*)\}/g)];
  assert.equal(overrides.length,1);
  assert.equal(overrides[0][1].trim(),'margin-top:14px;');
  assert.ok(!/\.discography-grid\s+\.catalog-title/.test(css));
  assert.match(css,/\.catalog-title\s*\{\s*font-size:\s*18px;/);
});

test('reordered release object fields are accepted but tampering, missing fields and array reordering are rejected',async()=>{
  const original=boot('#songs',backing(JSON.stringify(legacy('Reorder',70))));
  const world=JSON.parse(JSON.stringify(original.active()));
  function reorder(value){
    if(Array.isArray(value))return value.map(reorder);
    if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).reverse().map(([k,v])=>[k,reorder(v)]));
    return value;
  }
  const reordered=reorder(world);
  assert.ok(original.validWorld(reordered));
  const store=backing(JSON.stringify({schemaVersion:1,activeWorldId:world.id,worlds:[reordered]}));
  const loaded=boot('#songs',store);
  assert.equal(loaded.saveStatus().blocked,null);assert.equal(store.writes,0);
  await loaded.nodes['advance-week'].fire('click');await original.nodes['advance-week'].fire('click');
  assert.ok(loaded.validWorld(loaded.active()));assert.ok(original.validWorld(original.active()));
  const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
  assert.deepEqual(canonical(loaded.active().simulation),canonical(original.active().simulation));
  const bad=[
    s=>{s.songs[0].title='Tampered';},
    s=>{s.songs[0].id=s.songs[1].id;},
    s=>{s.songs[0].releaseDate='1901-01-02';},
    s=>{s.songs[0].extra=true;},
    s=>{delete s.songs[0].title;},
    s=>{s.songs.reverse();},
    s=>{s.artists.reverse();},
    s=>{s.rngState=(s.rngState+1)>>>0;},
    s=>{s.nextReleaseDays['0001']=null;},
    s=>{s.artists[0].memberCount='1';}
  ];
  for(const tamper of bad){
    const v=JSON.parse(JSON.stringify(world));tamper(v.simulation);
    assert.equal(original.validWorld(v),false);
  }
});
test('unchanged visible catalogs preserve their artwork nodes through time advancement',async()=>{
  const a=boot('#artists',backing(JSON.stringify(legacy('Keep nodes',0)))),x=a.nodes;
  const artists=a.content.children[0];
  await x['begin-simulation'].fire('click');
  assert.equal(a.content.children[0],artists);
  a.route('songs');const songs=a.content.children[0];
  for(let i=0;i<6;i++){await x['advance-day'].fire('click');assert.equal(a.content.children[0],songs);}
  let updated=false;
  for(let i=0;i<5;i++){
    const before=a.content.children[0],count=a.active().simulation.songs.length;
    await x['advance-week'].fire('click');
    if(a.active().simulation.songs.length===count)assert.equal(a.content.children[0],before);
    else{assert.notEqual(a.content.children[0],before);assert.equal(a.content.children[0].children.length,a.active().simulation.songs.length);updated=true;}
  }
  assert.ok(updated);
  a.route('artist/ABBA');let grid=a.content.children[1];
  for(let i=0;i<14;i++){
    const count=a.active().simulation.songs.filter(s=>s.primaryArtistId==='0007').length;
    await x['advance-day'].fire('click');
    const after=a.active().simulation.songs.filter(s=>s.primaryArtistId==='0007').length;
    if(count===after)assert.equal(a.content.children[1],grid);
    else{assert.notEqual(a.content.children[1],grid);assert.equal(a.content.children[1].children.length,after);grid=a.content.children[1];}
  }
});
test('artwork fit cache skips unchanged nodes and invalidates on dimensions, text and font changes',()=>{
  const mod=strip(read('js/catalog-view.mjs'));
  let measures=0;
  const doc={createRange(){measures++;return {selectNodeContents(){},getBoundingClientRect(){return {width:30};}};}};
  const api=new Function('document',mod+'\nreturn {fitPlaceholderCovers,invalidateArtworkFits};')(doc);
  let text={style:{},getBoundingClientRect(){return {width:84,height:20};}};
  const cover={clientWidth:100,clientHeight:100,querySelector(){return text;}};
  const container={querySelectorAll(){return [cover];}};
  api.fitPlaceholderCovers(container);assert.equal(measures,1);
  api.fitPlaceholderCovers(container);assert.equal(measures,1);
  cover.clientWidth=120;api.fitPlaceholderCovers(container);assert.equal(measures,2);
  api.invalidateArtworkFits();api.fitPlaceholderCovers(container);assert.equal(measures,3);
  text={...text,style:{}};api.fitPlaceholderCovers(container);assert.equal(measures,4);
  cover.clientWidth=0;api.fitPlaceholderCovers(container);assert.equal(measures,4);
});
test('profile headings can shrink and wrap within the available width; small-text contrast passes 4.5:1',()=>{
  assert.match(css,/\.page-title-row \.page-heading\s*\{[^}]*min-width:\s*0;[^}]*overflow-wrap:\s*anywhere/);
  const color=name=>css.match(new RegExp('--'+name+':\\s*#([0-9a-f]{6})'))[1];
  function luminance(hex){const rgb=hex.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;}
  const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
  assert.ok(contrast(color('cream'),color('coral'))>=4.5);
  assert.ok(contrast(color('cream'),'806b52')>=4.5);
});

test('decorative archive is confined to the title screen and preserves the four original links',()=>{
  const section=html.match(/<section class="menu-screen" data-menu="menu">[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...section.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]),['home','new-world','load-world','menu-settings']);
  assert.match(css,/:root\[data-page="menu"\] \.menu-view::before\s*\{[^}]*pointer-events:\s*none;[^}]*record-archive\.svg/);
  assert.match(css,/@media\(prefers-reduced-motion: reduce\)\s*\{\s*:root\[data-page="menu"\] \.menu-view::before\s*\{ animation: none;/);
  assert.match(read('assets/record-archive.svg'),/<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  const a=boot('#menu');assert.equal(a.loc.hash,'#menu');
  a.route('new-world');assert.equal(a.loc.hash,'#new-world');
});

test('archive artwork uses sixteen independently named original sleeve designs and a seamless repeat',()=>{
  const asset=read('assets/record-archive.svg');
  const designs=[...asset.matchAll(/data-design="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(designs.length,16);assert.equal(new Set(designs).size,16);
  assert.match(asset,/viewBox="0 0 600 600"/);
  assert.match(asset,/id="paper"/);
  assert.ok(!/<image\b|<script\b|<foreignObject\b|(?:href|src)="https?:/i.test(asset));
  assert.match(css,/background-size:\s*600px 600px/);
  assert.match(css,/to \{ background-position: 600px 600px; \}/);
  assert.match(css,/record-archive\.svg\?v=0\.9\.48/);
});

test('title screen preserves readable disabled state and avoids excessive motion on narrow screens',()=>{
  assert.match(css,/:root\[data-page="menu"\] #continue-world\[aria-disabled="true"\]\s*\{[^}]*opacity:\s*1;[^}]*color:\s*#6e5941;[^}]*background:\s*#e6d6b3/);
  assert.match(css,/@media\(max-width:600px\)\s*\{\s*:root\[data-page="menu"\] \.menu-view::before \{ animation: none; \}/);
  assert.match(css,/:root\[data-page="menu"\] \.menu-view::before\s*\{[\s\S]*?inset:\s*-24vmax/);
  assert.match(css,/overflow: hidden; overflow: clip/);
  assert.ok(html.includes('%23b94b3d'));
  const a=boot('#menu');assert.equal(a.nodes['continue-world'].attrs['aria-disabled'],'true');
  a.route('new-world');a.nodes['world-name'].value='Archive polish';
  return a.nodes['new-world-form'].fire('submit').then(()=>{a.route('menu');assert.equal(a.nodes['continue-world'].attrs['aria-disabled'],'false');});
});
