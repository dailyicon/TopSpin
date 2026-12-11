import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL('../'+p, import.meta.url), 'utf8');
const html=read('index.html'),css=read('styles.css');
const modules=['calendar','worlds','storage','chart-dates','sample-charts','song-history','app'];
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
  const api=new Function('document','location','window','history','crypto','localStorage','navigator','indexedDB',source+'\nreturn {renderPage,active:()=>activeWorld,worlds,normalizeWorldName,validWorld,worldNameDuplicated,saveStatus,decodeSave,commitChange,addWorld,renameWorld,selectWorld,advanceWorld,createCalendar,advanceCalendar,chartDateValue,chartDayFromDate,createChartBrowseState,sampleChart,sampleDirectory,sampleArtistRoute,sampleSongHistory,songHistoryStats,chartMovement,fittingTitleSize,fitSampleChartTitles};')(doc,loc,win,history,crypto,store,{},db);
  return {...api,nodes,loc,store,heading,links,route(k){loc.hash='#'+k;api.renderPage(true);}};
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
const lum=h=>h.match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((a,b)=>b-a);return (x+.05)/(y+.05);};
test('chart movement, rank and artist text meet 4.5:1 on every row',()=>{
  for(const selector of ['movement-up','movement-down','movement-steady','movement-new','movement-return','sample-rank','sample-artist']){
    const match=css.match(new RegExp('\\.'+selector+'\\s*\\{\\s*color:\\s*#([0-9a-f]{6})','i'));
    assert.ok(match,selector);
    for(const bg of ['fff8e5','f5e8c9','f9dda4'])assert.ok(contrast(match[1],bg)>=4.5,selector+' '+bg);
  }
});
test('calendar milestones and historical browsing remain independent',()=>{
  const a=boot(),w={id:'a',calendar:a.createCalendar()},b=a.createChartBrowseState();
  a.advanceCalendar(w.calendar,35);assert.equal(a.chartDateValue(b.sync(w).selected),'1901-02-04');
  b.choose(w,9);assert.equal(b.sync(w).selected,7);a.advanceCalendar(w.calendar,7);assert.equal(b.sync(w).selected,7);
  assert.equal(b.latest(w).selected,42);assert.equal(a.chartDayFromDate('1901-01-13',42),7);assert.equal(a.chartDayFromDate('1901-02-29',42),null);
  assert.equal(b.sync({id:'b',calendar:a.createCalendar()}).selected,null);
});
test('all catalog and chart links resolve correctly without writing saves',()=>{
  const a=boot('#artists',backing(JSON.stringify(legacy('Alpha',35)))),x=a.nodes;
  for(const [kind,count,cover] of [['artists',43,'artist-profile-cover'],['songs',100,'song-profile-cover'],['albums',100,'album-profile-cover']]){
    a.route(kind);const rows=a.sampleDirectory(kind),tiles=x[kind.slice(0,-1)+'-directory'].children;
    assert.equal(rows.length,count);assert.equal(tiles.length,count);
    const order=new Intl.Collator('en-US',{numeric:true,sensitivity:'base'});
    for(let i=0;i<count;i++){
      const r=rows[i],link=tiles[i].children[0];assert.equal(link.attrs.href,'#'+r.route);
      if(i)assert.ok(order.compare(rows[i-1].title,r.title)<=0);
      a.route(r.route);assert.equal(a.heading.textContent,r.title);assert.equal(x[cover].hidden,false);
      assert.equal(a.links.find(l=>l.attrs.href==='#'+kind).attrs['aria-current'],'location');
      if(r.artist){assert.equal(x['song-profile-artist'].attrs.href,'#'+a.sampleArtistRoute(r.artist));a.route(tiles[i].children[1].attrs.href.slice(1));assert.equal(a.heading.textContent,r.artist);}
    }
  }
  for(const kind of ['top-songs','top-albums']){
    a.route(kind);const rows=a.sampleChart(kind),table=x['sample-chart-table'].children[0].children[1].children;
    assert.equal(rows.length,100);assert.equal(table.length,100);
    rows.forEach((r,i)=>{assert.equal(r.rank,i+1);assert.ok(r.peak<=r.rank);if(i)assert.ok(r.points<rows[i-1].points);const links=table[i].children[2].children[0].children[1].children;a.route(links[0].attrs.href.slice(1));assert.equal(a.heading.textContent,r.title);a.route(links[1].attrs.href.slice(1));assert.equal(a.heading.textContent,r.artist);});
  }
  a.route('hot-100');assert.equal(a.loc.hash,'#top-songs');a.route('album/%');assert.equal(a.loc.hash,'#albums');
  assert.equal(a.store.writes,0);assert.equal(a.active().calendar.completedDays,35);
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

test('every artist discography contains only their catalog releases, with correct links and empty states',()=>{
  const a=boot('#artists',backing(JSON.stringify(legacy('Alpha',35)))),x=a.nodes;
  const albums=a.sampleDirectory('albums'),songs=a.sampleDirectory('songs');
  let albumTotal=0,songTotal=0;
  for(const artist of a.sampleDirectory('artists')){
    a.route(artist.route);
    assert.equal(x['artist-discography'].hidden,false);
    for(const [kind,all] of [['albums',albums],['songs',songs]]){
      const expected=all.filter(r=>r.artist===artist.title),tiles=x['discography-'+kind].children;
      assert.equal(tiles.length,expected.length);
      assert.equal(x['discography-'+kind+'-empty'].hidden,expected.length!==0);
      if(kind==='albums')albumTotal+=tiles.length;else songTotal+=tiles.length;
      tiles.forEach((tile,i)=>{
        const link=tile.children[0],release=expected[i];
        assert.equal(tile.children.length,1);
        assert.equal(link.attrs.href,'#'+release.route);
        assert.equal(link.children[1].textContent,release.title);
        a.route(release.route);
        assert.equal(a.heading.textContent,release.title);
        assert.equal(x['artist-discography'].hidden,true);
        assert.equal(x['song-profile-artist'].attrs.href,'#'+artist.route);
        a.route(artist.route);
      });
    }
  }
  assert.equal(albumTotal,100);assert.equal(songTotal,100);
  for(const route of ['home','artists','songs','albums','charts','top-songs','top-albums','records','settings']){
    a.route(route);assert.equal(x['artist-discography'].hidden,true);
  }
  assert.equal(a.store.writes,0);assert.equal(a.active().calendar.completedDays,35);
});

test('all song histories have consistent peaks, chart weeks, movement and points',()=>{
  const a=boot('#songs',backing(JSON.stringify(legacy('Alpha',35))));
  for(const song of a.sampleChart('top-songs')){
    const rows=a.sampleSongHistory(song.title,song.artist),stats=a.songHistoryStats(rows),last=rows.at(-1);
    assert.equal(stats.peak,song.peak);assert.equal(stats.weeks,song.weeks);
    assert.equal(last.rank,song.rank);assert.equal(last.prior,song.prior);assert.equal(last.points,song.points);
    assert.equal(stats.numberOnes,rows.filter(r=>r.rank===1).length);
    for(let i=0;i<rows.length;i++){
      const r=rows[i];if(i)assert.equal(r.day-rows[i-1].day,7);
      if(r.rank===null){assert.equal(r.points,null);continue;}
      assert.ok(r.rank>=1&&r.rank<=100&&r.points>0);
      assert.equal(r.prior,i===0?'NEW':rows[i-1].rank===null?'RE':rows[i-1].rank);
    }
  }
  assert.equal(a.sampleSongHistory('missing','missing').length,0);
});
test('song history graph and table render correctly without the inspector and never write saves',()=>{
  const a=boot('#songs',backing(JSON.stringify(legacy('Alpha',35)))),x=a.nodes;
  for(const song of a.sampleDirectory('songs')){
    a.route(song.route);
    const rows=a.sampleSongHistory(song.title,song.artist),stats=a.songHistoryStats(rows);
    assert.equal(x['song-chart-history'].hidden,false);
    assert.equal(x['song-history-peak'].textContent,'#'+stats.peak);
    assert.equal(x['song-history-weeks'].textContent,String(stats.weeks));
    const graph=x['song-history-graph'].children,svg=graph[0].children[0],table=x['song-history-table'].children[0].children[1].children;
    assert.equal(graph.length,1);
    assert.equal(svg.tag,'svg');assert.equal(table.length,rows.length);
    assert.equal(svg.children.filter(c=>c.tag==='circle').length,stats.weeks);
    assert.equal(table[0].children[1].textContent,String(rows[0].rank));
    for(let i=0;i<rows.length;i++){
      const r=rows[i];
      assert.equal(table[i].children[1].textContent,r.rank===null?'—':String(r.rank));
      assert.equal(table[i].children[2].textContent,r.rank===null?'OFF':a.chartMovement(r.rank,r.prior).text);
      assert.equal(table[i].children[3].textContent,r.points===null?'—':r.points.toLocaleString('en-US'));
    }
  }
  for(const route of ['home','artists','songs','albums','charts','top-songs','top-albums','records','settings',a.sampleDirectory('artists')[0].route,a.sampleDirectory('albums')[0].route]){a.route(route);assert.equal(x['song-chart-history'].hidden,true);}
  assert.equal(a.store.writes,0);assert.equal(a.active().calendar.completedDays,35);
});

test('profile names preserve exact capitalization without placeholder metadata or type labels',()=>{
  assert.ok(!html.includes('song-profile-type'));
  const a=boot('#songs',backing(JSON.stringify(legacy('Alpha',35)))),x=a.nodes;
  for(const kind of ['artists','songs','albums']){
    for(const entry of a.sampleDirectory(kind)){
      a.route(entry.route);
      assert.equal(a.heading.textContent,entry.title);
      if(entry.artist)assert.equal(x['song-profile-artist'].textContent,entry.artist);
    }
  }
  for(const kind of ['artist','song','album']){
    assert.ok(css.includes('.page-title-row[data-'+kind+'-profile="true"] .page-heading'));
  }
  assert.match(css,/\.page-title-row\[data-album-profile="true"\] \.page-heading\s*\{\s*text-transform:\s*none/);
  assert.match(css,/\.song-history-stats > div\s*\{[^}]*text-align:\s*center/);
  assert.match(css,/\.song-history-columns\s*\{[^}]*grid-template-columns:\s*minmax\(0,1\.3fr\) minmax\(0,1fr\)/);
  assert.match(css,/@media\(max-width:1100px\)\s*\{\s*\.song-history-columns\s*\{\s*grid-template-columns:\s*minmax\(0,1fr\)/);
  assert.match(html,/<div class="song-history-columns">\s*<div id="song-history-graph"[^>]*><\/div>\s*<div id="song-history-table"/);
  assert.equal(a.store.writes,0);
});

test('main charts use balanced fixed columns and the three main directories use smaller tiles',()=>{
  assert.match(css,/#sample-chart-table \.sample-chart-table\s*\{[^}]*table-layout:\s*fixed;[^}]*min-width:\s*620px/);
  const widths=[...css.matchAll(/#sample-chart-table \.sample-chart-table thead th:nth-child\((\d+)\)\s*\{\s*width:\s*(\d+)%/g)].map(m=>[Number(m[1]),Number(m[2])]);
  assert.deepEqual(widths,[[1,9],[2,10],[3,48],[4,10],[5,10],[6,13]]);
  assert.equal(widths.reduce((n,w)=>n+w[1],0),100);
  assert.match(css,/#sample-chart-table \.sample-release\s*\{\s*width:\s*auto;\s*min-width:\s*0/);
  assert.match(css,/:is\(#artist-directory, #song-directory, #album-directory\)\s*\{\s*grid-template-columns:\s*repeat\(auto-fill, minmax\(0, 120px\)\)/);
  assert.match(css,/@media\(max-width:420px\)\s*\{\s*:is\(#artist-directory, #song-directory, #album-directory\)\s*\{\s*grid-template-columns:\s*repeat\(2, minmax\(0, 120px\)\)/);
  assert.match(css,/\.catalog-directory\s*\{[^}]*repeat\(auto-fill, minmax\(0, 160px\)\)/);
  assert.match(css,/\.history-table\s*\{\s*min-width:\s*350px/);
  assert.match(css,/\.chart-directory\s*\{[^}]*repeat\(auto-fill, minmax\(0, 160px\)\)/);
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

test('chart history has no redundant visible heading or subtitle',()=>{
  assert.ok(!html.includes('Top Songs · Sample data'));
  assert.ok(!html.includes('song-history-note'));
  assert.ok(!css.includes('song-history-note'));
  assert.ok(!html.includes('song-history-heading'));
  assert.match(html,/<section id="song-chart-history"[^>]*aria-label="Chart history">\s*<dl class="song-history-stats">/);
});

test('compact main chart and simplified song profile layout',()=>{
  assert.ok(!html.includes('song-profile-metadata'));
  assert.ok(!html.includes('song-history-number-ones'));
  assert.ok(!read('js/song-history.mjs').includes('history-selection'));
  assert.match(css,/#sample-chart\s*\{\s*width:\s*100%;\s*max-width:\s*810px;\s*margin-right:\s*auto/);
  assert.match(css,/\.song-history-stats\s*\{\s*display:\s*grid;\s*grid-template-columns:\s*repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css,/\.history-table thead th:nth-child\(3\)\s*\{\s*text-align:\s*center/);
  assert.match(css,/\.history-table tbody th\s*\{\s*font-size:\s*14px/);
  assert.match(css,/\.time-field strong\s*\{\s*font-size:\s*16px/);
});

test('single-line title fitting preserves normal size and chooses the largest fitting tenth of a pixel',()=>{
  const a=boot('#top-songs',backing(JSON.stringify(legacy('Alpha',35))));
  for(const base of [19,18.5,15.25]){
    assert.equal(a.fittingTitleSize(base,()=>true),base);
    for(let i=1;i<Math.floor(base*10);i++){
      const limit=(i+.45)/10;
      const actual=a.fittingTitleSize(base,size=>size<=limit);
      assert.equal(actual,i/10);
    }
  }
  assert.equal(a.fittingTitleSize(19,size=>size*35<=270),7.7);
  assert.match(css,/#sample-chart-table \.sample-title\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(css,/#sample-chart-table \.sample-release-details\s*\{[^}]*flex:\s*1 1 0/);
  assert.match(read('js/app.mjs'),/document\.fonts\.ready\.then\(refitChartTitles\)/);
  assert.match(read('js/app.mjs'),/chartObserver\.observe\(sampleChartTable\)/);
  assert.equal(a.store.writes,0);
});

test('all main chart row text uses bold weights or the existing heavy rank display font',()=>{
  assert.match(css,/#sample-chart-table \.sample-title, #sample-chart-table \.sample-artist, #sample-chart-table \.sample-movement, #sample-chart-table \.sample-number\s*\{\s*font-weight:\s*700;\s*\}/);
  assert.match(css,/\.sample-chart-table \.sample-rank\s*\{[^}]*font-family:\s*var\(--font-heading\)/);
});

test('compact main chart preserves the release column width while narrowing numeric columns',()=>{
  const cap=Number(css.match(/#sample-chart\s*\{[^}]*max-width:\s*(\d+)px/)[1]);
  const columns=[...css.matchAll(/#sample-chart-table \.sample-chart-table thead th:nth-child\(\d+\)\s*\{\s*width:\s*(\d+)%/g)].map(m=>Number(m[1])*cap/100);
  const before=[81,99,387,108,108,117];
  assert.ok(columns[2]>=before[2]);
  for(const i of [0,1,3,4,5])assert.ok(columns[i]<before[i]);
});


test('both chart logos share framed typography, retain distinct colors and omit the test tile',()=>{
  assert.match(html,/<a class="chart-link" href="#top-songs"><span class="chart-cover chart-cover-songs">/);
  assert.match(html,/<a class="chart-link" href="#top-albums"><span class="chart-cover chart-cover-albums">/);
  assert.ok(!html.includes('chart-test-tile'));assert.ok(!html.includes('Top Artists'));
  assert.match(css,/\.chart-cover-songs\s*\{\s*background:\s*var\(--coral\)/);
  assert.match(css,/\.chart-cover-albums\s*\{\s*background:\s*var\(--teal\)/);
  assert.match(css,/\.chart-cover-songs \.chart-logo, \.chart-cover-albums \.chart-logo\s*\{\s*border:\s*2px solid currentColor/);
  assert.match(css,/\.chart-logo\s*\{[^}]*align-items:\s*center;[^}]*justify-content:\s*center;[^}]*text-align:\s*center/);
});
test('all placeholder covers display exact names in directories, profiles and main chart thumbnails',()=>{
  const a=boot('#artists',backing(JSON.stringify(legacy('Alpha',35)))),x=a.nodes;
  for(const [kind,cover] of [['artists','artist-profile-cover'],['songs','song-profile-cover'],['albums','album-profile-cover']]){
    a.route(kind);const entries=a.sampleDirectory(kind),tiles=x[kind.slice(0,-1)+'-directory'].children;
    entries.forEach((entry,i)=>{
      const art=tiles[i].children[0].children[0];
      assert.equal(art.className,'catalog-cover placeholder-cover');
      assert.equal(art.children[0].textContent,entry.title);
      assert.equal(art.attrs['aria-hidden'],'true');
      a.route(entry.route);assert.equal(x[cover].children[0].textContent,entry.title);
      if(kind==='artists'){
        for(const [type,rows] of [['albums',a.sampleDirectory('albums')],['songs',a.sampleDirectory('songs')]]){
          const expected=rows.filter(r=>r.artist===entry.title);
          x['discography-'+type].children.forEach((tile,j)=>assert.equal(tile.children[0].children[0].children[0].textContent,expected[j].title));
        }
      }
      a.route(kind);
    });
  }
  for(const kind of ['top-songs','top-albums']){
    a.route(kind);const rows=a.sampleChart(kind),table=x['sample-chart-table'].children[0].children[1].children;
    rows.forEach((row,i)=>{
      const art=table[i].children[2].children[0].children[0];
      assert.equal(art.className,'sample-artwork placeholder-cover');
      assert.equal(art.children[0].textContent,row.title);
    });
  }
  assert.match(css,/\.placeholder-cover-text\s*\{[^}]*text-align:\s*center;[^}]*overflow-wrap:\s*anywhere/);
  assert.match(read('js/app.mjs'),/document\.fonts\.ready\.then\(refitArtwork\)/);
  assert.equal(a.store.writes,0);
});

test('music placeholders use coral, including hover, without changing the chart logo colors',()=>{
  for(const selector of ['sample-artwork','artist-profile-cover','catalog-cover'])assert.match(css,new RegExp('\\.'+selector+' \\{[^}]*background: var\\(--coral\\)'));
  assert.match(css,/\.catalog-link:hover \.catalog-cover\s*\{\s*background:\s*#ad4639/);
  assert.match(css,/\.chart-cover-songs\s*\{\s*background:\s*var\(--coral\)/);
  assert.match(css,/\.chart-cover-albums\s*\{\s*background:\s*var\(--teal\)/);
});
