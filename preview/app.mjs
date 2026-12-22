import {createWorld,advance,validate,date,chartDate,movement,MAX_DAY,hash} from './engine.mjs?v=0.9.51';
const app=document.querySelector('#app'),dlg=document.querySelector('#dialog'),toast=document.querySelector('#toast');
const fmt=n=>Number(n||0).toLocaleString('en-US'),compact=n=>Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n||0);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dstr=d=>d?new Date(date(d)+'T00:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}):'Pre-Launch';
const wdate=w=>dstr(w*7);
const icons={home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',charts:'M4 20V12h3v8 M11 20V4h3v16 M18 20v-8h3v8',artists:'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10 M3 22v-2a9 9 0 0 1 18 0v2',songs:'M9 18V5l12-3v13 M9 8l12-3 M9 18a3 2 0 1 1-6 0 3 2 0 0 1 6 0 M21 15a3 2 0 1 1-6 0 3 2 0 0 1 6 0',albums:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',records:'M7 3h10v8a5 5 0 0 1-10 0z M7 5H3v4a4 4 0 0 0 4 4 M17 5h4v4a4 4 0 0 1-4 4 M12 16v5 M7 21h10',awards:'M12 2 15 8l7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',industry:'M3 20h18M5 17V9h4v8M10 17V4h4v13M15 17v-5h4v5',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2'};
const nav=Object.keys(icons);
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const cap=s=>s[0].toUpperCase()+s.slice(1);
const palette=[['#b94b3d','#f3d69b','#54372d'],['#345d54','#9bbdab','#21372f'],['#445c79','#b4c8dd','#263248'],['#b27d36','#e8cd8e','#624432'],['#69506b','#d9b4ca','#402d45'],['#a85460','#f5dba5','#5d3238'],['#2c707a','#afddd6','#21404c'],['#595743','#c9c095','#38382a'],['#683b42','#dfb0a8','#332a2d'],['#424a65','#d3b0a1','#20263c'],['#8c5635','#eecc8b','#4e2d1e'],['#516f46','#c6d49f','#30422c'],['#73614e','#e5dbc4','#312b25'],['#963e50','#f0b5a6','#3c2d3d'],['#3f667f','#e0cda5','#233a50'],['#9f6739','#ead5aa','#58412f']];
const cover=(o,tiny=false,hero=false)=>{const p=palette[(o.color||0)%palette.length],name=o.title||o.name||'Top Spin';return '<div class="cover '+(tiny?'tiny':'')+' '+(hero?'hero-cover':'')+'" data-pattern="'+(hash(name)%5)+'" style="--c1:'+p[0]+';--c2:'+p[1]+';--c3:'+p[2]+'"><strong>'+esc(name)+'</strong></div>'};
let db,world=null,metas=[],busy=false,screen='menu',view={key:'',page:0,q:'',sort:'',genre:'all',week:null,kind:'songs',year:null,metric:'points'},lastRoute='';
const sleep=()=>new Promise(r=>setTimeout(r,0));
function notify(s){toast.textContent=s;toast.hidden=false;clearTimeout(notify.t);notify.t=setTimeout(()=>toast.hidden=true,4200)}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('topspin:preview:0.9.51',1);req.onupgradeneeded=()=>{req.result.createObjectStore('worlds',{keyPath:'id'});req.result.createObjectStore('meta',{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function read(store,key){return new Promise((res,rej)=>{const tx=db.transaction(store,'readonly'),r=key===undefined?tx.objectStore(store).getAll():tx.objectStore(store).get(key);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function meta(w){return{id:w.id,name:w.name,day:w.day,size:w.artists.length,rev:w.rev,modified:Date.now()}}
function save(w,expected=null){return new Promise((res,rej)=>{const tx=db.transaction(['worlds','meta'],'readwrite'),m=tx.objectStore('meta'),s=tx.objectStore('worlds'),q=m.get(w.id);let error;q.onsuccess=()=>{if((expected===null&&q.result)||(expected!==null&&q.result?.rev!==expected)){error=Error('World changed in another tab. Reload before advancing.');tx.abort();return}w.rev=(expected??-1)+1;s.put(w);m.put(meta(w))};tx.oncomplete=()=>res();tx.onabort=()=>rej(error||tx.error||Error('Save failed'));tx.onerror=()=>{};})}
async function refreshMetas(){metas=(await read('meta')).sort((a,b)=>b.modified-a.modified)}
async function removeWorld(id){return new Promise((res,rej)=>{const tx=db.transaction(['worlds','meta'],'readwrite');tx.objectStore('worlds').delete(id);tx.objectStore('meta').delete(id);tx.oncomplete=res;tx.onabort=()=>rej(tx.error)})}
function go(path){if(location.hash==='#'+path)render();else location.hash=path}
function stat(label,val){return '<div class="stat"><span>'+esc(label)+'</span><strong>'+esc(val)+'</strong></div>'}
function stats(list){return '<div class="stats">'+list.map(x=>stat(...x)).join('')+'</div>'}
function section(title,body,link=''){return '<section class="section"><div class="section-head"><h2>'+esc(title)+'</h2>'+link+'</div>'+body+'</section>'}
const link=(kind,id,label,cls='')=>'<a class="'+cls+'" href="#'+kind+'/'+id+'">'+esc(label)+'</a>';
const artist=id=>world.artists[id];
const artistLink=id=>link('artist',id,artist(id)?.name||'Unknown','artistlink');
function credits(s){return artistLink(s.a)+(s.feat!=null?' & '+artistLink(s.feat):'')}
const empty=s=>'<div class="empty">'+esc(s)+'</div>';
const nameOf=(kind,id)=>kind==='artists'?artist(id):kind==='albums'?world.albums[id]:world.songs[id];
const singular=k=>k==='artists'?'artist':k==='albums'?'album':'song';
function tile(kind,o){return '<div class="tile"><a href="#'+singular(kind)+'/'+o.id+'">'+cover(o)+'</a><strong>'+link(singular(kind),o.id,o.name||o.title)+'</strong><small>'+(kind==='artists'?esc(o.genre):credits(o))+'</small></div>'}
function tiles(kind,items){return items.length?'<div class="catalog">'+items.map(o=>tile(kind,o)).join('')+'</div>':empty('No releases yet.')}
function row(kind,o,rank='',detail=''){return '<div class="list-row">'+cover(o,true)+'<div><strong>'+link(singular(kind),o.id,o.name||o.title)+'</strong><small>'+(kind==='artists'?esc(o.genre):credits(o))+'</small></div><div class="num">'+esc(rank)+'</div>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</div>'}
function title(title,desc='',extra=''){return '<div class="titlebar"><div><h1>'+esc(title)+'</h1>'+(desc?'<p class="sub">'+esc(desc)+'</p>':'')+'</div>'+extra+'</div>'}
function select(id,list,value){return '<select id="'+id+'">'+list.map(([v,t])=>'<option value="'+esc(v)+'"'+(String(v)===String(value)?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'}
function btn(action,label,extra='',primary=false){return '<button data-act="'+action+'" '+extra+(primary?' class="primary"':'')+'>'+esc(label)+'</button>'}
function actionBtn(action,label,attrs='',active=false){return '<button data-act="'+action+'" '+attrs+' class="'+(active?'active':'')+'">'+esc(label)+'</button>'}
function menu(){
 const route=location.hash.slice(1)||'menu';let body='';
 if(route==='new'){body='<h2>New World</h2><form id="newForm" class="menu-panel-inner"><label>World name<input name="name" maxlength="80" placeholder="My World" required></label><label style="margin-top:12px">Artists'+select('population',[[100,'100 artists'],[250,'250 artists'],[500,'500 artists'],[1000,'1,000 artists']],1000)+'</label><label style="margin-top:12px">Seed (optional)<input name="seed" maxlength="80" placeholder="Random seed"></label><button class="primary" type="submit" style="margin-top:16px">Create World</button></form><a class="btn" href="#menu">Main Menu</a>'}
 else if(route==='load'){body='<h2>Load World</h2>'+(!metas.length?empty('No preview worlds yet.'):'')+metas.map(m=>'<div class="world-row"><button data-act="load" data-id="'+esc(m.id)+'"><strong>'+esc(m.name)+'</strong><small>'+esc(dstr(m.day))+' · '+fmt(m.size)+' artists</small></button>'+btn('delete','×','data-id="'+esc(m.id)+'" aria-label="Delete world"')+'</div>').join('')+'<a class="btn" href="#menu">Main Menu</a>'}
 else{body='<div class="brand">Top Spin</div>'+btn('continue','Continue',metas.length?'':'disabled',true)+'<a class="btn" href="#new">New World</a><a class="btn" href="#load">Load World</a>'+btn('import','Import World')+'<p class="muted" style="text-align:center">V0.9.51 experimental preview</p>'}
 app.innerHTML='<div class="menu"><div class="menu-panel">'+body+'</div></div><span class="version">V0.9.51</span>';
}
function chartTable(kind,week,limit=100){
 const rows=world.charts[week-1]?.[kind]||[];
 if(!rows.length)return empty('No '+kind+' have charted for this week.');
 return '<div class="table-wrap"><table><thead><tr><th>Rank</th><th class="release">'+(kind==='songs'?'Song':'Album')+'</th><th>Move</th><th>Peak</th><th>Wks</th><th>Points</th><th>Streams</th>'+ (kind==='songs'?'<th>Radio</th>':'')+'<th>Sales</th></tr></thead><tbody>'+rows.slice(0,limit).map((r,i)=>{const obj=nameOf(kind,r[0]),m=movement(obj,week,i+1),cls=typeof m==='string'?'flat':m>0?'up':m<0?'down':'flat',txt=typeof m==='string'?m:m>0?'▲ '+m:m<0?'▼ '+(-m):'—';return '<tr><td class="rank">'+(i+1)+'</td><td class="release"><div class="info">'+cover(obj,true)+'<div><strong>'+link(singular(kind),obj.id,obj.title,'songlink')+'</strong><small>'+credits(obj)+'</small></div></div></td><td class="movement '+cls+'">'+txt+'</td><td>'+r[5]+'</td><td>'+r[6]+'</td><td>'+fmt(r[1])+'</td><td>'+compact(r[2])+'</td>'+(kind==='songs'?'<td>'+compact(r[3])+'</td>':'')+'<td>'+fmt(r[4])+'</td></tr>'}).join('')+'</tbody></table></div>';
}
function home(){
 const w=world,week=w.charts.length,last=w.charts.at(-1),s=last?.songs[0],b=last?.albums[0],leader=(r,k)=>r?'<a class="leader" href="#'+singular(k)+'/'+r[0]+'">'+cover(nameOf(k,r[0]))+'<div><div class="label">#1 '+(k==='songs'?'Song':'Album')+'</div><h2>'+esc(nameOf(k,r[0]).title)+'</h2><p class="muted">'+esc(artist(nameOf(k,r[0]).a).name)+'</p><p style="margin-top:5px">'+fmt(r[1])+' points</p></div></a>':empty('No #1 '+(k==='songs'?'song':'album')+' yet.');
 const recent=w.songs.slice(-12).reverse();const leaders=[...w.artists].sort((a,b)=>b.pop-a.pop||a.id-b.id).slice(0,7);
 return title(w.name,'')+(!w.day?'<div class="notice">Begin the simulation to start the music industry on January 1, 1901.</div>':'')+stats([['Artists',fmt(w.artists.length)],['Songs',fmt(w.songs.length)],['Albums',fmt(w.albums.length)],['Chart weeks',fmt(week)]])+'<div class="layout">'+leader(s,'songs')+leader(b,'albums')+'</div><div class="layout">'+section('Top Songs',week?chartTable('songs',week,10):empty('The first chart publishes January 7, 1901.'),'<a href="#charts">Full chart</a>')+section('Most popular artists','<div class="panel">'+leaders.map((a,i)=>row('artists',a,'#'+(i+1),a.pop.toFixed(1))).join('')+'</div>','<a href="#artists">Artists</a>')+'</div>'+section('Latest releases',tiles('songs',recent),'<a href="#songs">Songs</a>')+section('Recent industry events',events(12));
}
function charts(){
 const n=world.charts.length,week=Math.min(n,view.week??n),kind=view.kind;
 return title(kind==='songs'?'Top Songs 100':'Top Albums 100',week?wdate(week):'')+'<div class="toolbar">'+actionBtn('kind','Top Songs','data-kind="songs"',kind==='songs')+actionBtn('kind','Top Albums','data-kind="albums"',kind==='albums')+'<span class="spacer"></span>'+btn('week','‹','data-delta="-1" '+(week<=1?'disabled':''))+'<input id="chartWeek" type="number" min="1" max="'+Math.max(1,n)+'" value="'+Math.max(1,week)+'" aria-label="Chart week" style="width:82px" '+(!n?'disabled':'')+'>'+btn('week','›','data-delta="1" '+(week>=n?'disabled':''))+btn('latest','Latest',!n?'disabled':'')+'</div>'+(!n?empty('First chart: January 7, 1901.'):chartTable(kind,week));
}
function directory(kind){
 let items=world[kind],q=view.q.toLowerCase().trim(),options=kind==='artists'?[['name','Name'],['pop','Popularity'],['points','Career points'],['no1','No. 1 songs'],['awards','Awards']]:[['recent','Newest'],['name','Title'],['points','Lifetime points'],['peak','Peak rank'],['weeks','Weeks charted']];
 const sorter=view.sort||options[0][0];
 items=items.filter(o=>(!q||(o.name||o.title).toLowerCase().includes(q)||(kind!=='artists'&&artist(o.a).name.toLowerCase().includes(q)))&&(kind!=='artists'||view.genre==='all'||o.genre===view.genre));
 items.sort((a,b)=>sorter==='name'?(a.name||a.title).localeCompare(b.name||b.title):sorter==='recent'?b.day-a.day||b.id-a.id:sorter==='peak'?(a.peak||101)-(b.peak||101)||b.points-a.points:(b[sorter]??b.stats?.[sorter]??0)-(a[sorter]??a.stats?.[sorter]??0)||a.id-b.id);
 const pages=Math.max(1,Math.ceil(items.length/72));view.page=Math.min(view.page,pages-1);const part=items.slice(view.page*72,(view.page+1)*72);
 return title(cap(kind),fmt(items.length)+' '+kind)+'<div class="toolbar"><input id="query" type="search" placeholder="Search '+kind+'" value="'+esc(view.q)+'" autocomplete="off">'+select('sort',options,sorter)+(kind==='artists'?select('genre',[['all','All genres'],...[...new Set(world.artists.map(a=>a.genre))].sort().map(g=>[g,g])],view.genre):'')+'</div><div id="results">'+(part.length?tiles(kind,part):empty('No matching '+kind+'.'))+'</div>'+pager(pages);
}
function pager(pages){return pages>1?'<div class="pager">'+btn('page','Previous','data-delta="-1" '+(!view.page?'disabled':''))+'<span>'+(view.page+1)+' / '+pages+'</span>'+btn('page','Next','data-delta="1" '+(view.page>=pages-1?'disabled':''))+'</div>':''}
function plot(values,rank=false){
 if(values.length<2)return empty('Not enough history yet.');
 const W=620,H=190,p=26,min=rank?1:Math.min(0,...values.map(v=>v[1])),max=rank?100:Math.max(1,...values.map(v=>v[1])),mn=values[0][0],mx=values.at(-1)[0],pos=(v)=>[p+(v[0]-mn)/Math.max(1,mx-mn)*(W-2*p),p+(rank?(v[1]-min):(max-v[1]))/Math.max(1,max-min)*(H-2*p)];
 const display=values.length>800?values.filter((_,i)=>i%Math.ceil(values.length/800)===0||i===values.length-1):values;
 return '<svg class="plot" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+(rank?'Chart rank history':'Popularity history')+'">'+[0,1,2,3,4].map(i=>{const y=p+i*(H-2*p)/4;return '<line x1="'+p+'" x2="'+(W-p)+'" y1="'+y+'" y2="'+y+'"/><text x="1" y="'+(y+3)+'">'+Math.round(rank?min+i*(max-min)/4:max-i*(max-min)/4)+'</text>'}).join('')+'<polyline points="'+display.map(pos).map(a=>a.join(',')).join(' ')+'"/><text x="'+p+'" y="'+(H-4)+'">'+(rank?esc(chartDate(mn)):mn)+'</text><text x="'+(W-p-60)+'" y="'+(H-4)+'">'+(rank?esc(chartDate(mx)):mx)+'</text></svg>';
}
function artistProfile(a){
 const st=a.stats,ss=a.songs.map(i=>world.songs[i]),bs=a.albums.map(i=>world.albums[i]),hits=[...ss].sort((a,b)=>b.points-a.points).slice(0,10);
 const pageSize=60,items=(view.kind==='albums'?bs:ss).slice().reverse(),pages=Math.max(1,Math.ceil(items.length/pageSize));view.page=Math.min(view.page,pages-1);
 return '<div class="profile">'+cover(a,false,true)+'<div><h1>'+esc(a.name)+'</h1><p class="muted">'+esc(a.genre)+' · '+esc(a.type)+'</p><div class="meter" title="Popularity"><i style="width:'+a.pop+'%"></i></div><small>Popularity '+a.pop.toFixed(1)+' / 100</small></div></div>'+stats([['Songs',fmt(ss.length)],['Albums',fmt(bs.length)],['Chart entries',fmt(st.entries)],['Top 10 songs',fmt(st.top10)],['No. 1 songs',fmt(st.no1)],['Weeks at No. 1',fmt(st.weeks1)],['No. 1 albums',fmt(st.albumNo1)],['Awards',fmt(st.awards)]])+'<div class="layout">'+section('Career popularity','<div class="panel">'+plot(a.history.map(r=>[r[0],r[1]]).concat(a.history.length?[]:[[1901,a.pop]]))+'</div>')+section('Biggest songs','<div class="panel">'+(hits.length?hits.map((s,i)=>row('songs',s,i+1,compact(s.points)+' pts')).join(''):empty('No songs yet.'))+'</div>')+'</div>'+section('Discography','<div class="toolbar">'+actionBtn('kind','Songs','data-kind="songs"',view.kind==='songs')+actionBtn('kind','Albums','data-kind="albums"',view.kind==='albums')+'</div>'+tiles(view.kind,items.slice(view.page*pageSize,(view.page+1)*pageSize))+pager(pages));
}
function releaseProfile(kind,o){
 const h=o.h.slice().reverse(),pageSize=50,pages=Math.max(1,Math.ceil(h.length/pageSize));view.page=Math.min(view.page,pages-1);
 const rows=h.slice(view.page*pageSize,(view.page+1)*pageSize);
 const history=rows.length?'<div class="table-wrap"><table><thead><tr><th class="release">Chart date</th><th>Rank</th><th>Points</th></tr></thead><tbody>'+rows.map(r=>'<tr><td class="release"><a href="#charts" data-chart="'+r[0]+'" data-kind="'+kind+'">'+wdate(r[0])+'</a></td><td>'+r[1]+'</td><td>'+fmt(r[2])+'</td></tr>').join('')+'</tbody></table></div>'+pager(pages):empty('Has not charted.');
 return '<div class="profile">'+cover(o,false,true)+'<div><h1>'+esc(o.title)+'</h1><p class="muted">'+credits(o)+'</p><p class="muted">'+esc(dstr(o.day))+'</p>'+(kind==='songs'&&o.album!==null?'<p>'+link('album',o.album,world.albums[o.album]?.title||'Album','link')+'</p>':'')+'</div></div>'+stats([['Peak',o.peak?'#'+o.peak:'—'],['Chart weeks',fmt(o.weeks)],['Weeks at No. 1',fmt(o.weeks1)],['Lifetime points',compact(o.points)],['Streams',compact(o.streams)],['Sales',compact(o.sales)]])+(kind==='albums'?section('Tracklist','<div class="panel">'+o.tracks.map((id,i)=>row('songs',world.songs[id],i+1,world.songs[id].peak?'#'+world.songs[id].peak:'—')).join('')+'</div>'):'')+section('Chart trajectory','<div class="panel">'+plot(o.h.map(r=>[r[0],r[1]]),true)+'</div>')+section('Chart history',history);
}
function events(count=30){return world.events.length?'<div class="panel events">'+world.events.slice(-count).reverse().map(e=>'<div class="list-row"><span class="pill">'+esc(e[1])+'</span><div><strong>'+esc(e[3])+'</strong><small>'+artistLink(e[2])+'</small></div><small>'+wdate(e[0])+'</small></div>').join('')+'</div>':empty('No industry events yet.')}
function records(){
 const metric=view.metric,kind=view.kind,items=world[kind].slice(),isA=kind==='artists',choices=isA?[['points','Career points'],['no1','No. 1 songs'],['weeks1','Weeks at No. 1'],['albumNo1','No. 1 albums'],['awards','Awards']]:[['points','Lifetime points'],['weeks','Weeks charted'],['weeks1','Weeks at No. 1'],['streams','Streams'],['sales','Sales']];
 const key=choices.some(x=>x[0]===metric)?metric:choices[0][0],get=o=>isA?o.stats[key]:o[key];items.sort((a,b)=>get(b)-get(a)||a.id-b.id);const top=items.slice(0,100).filter(o=>get(o)>0);
 return title('Records')+'<div class="toolbar">'+['songs','albums','artists'].map(k=>actionBtn('kind',cap(k),'data-kind="'+k+'"',k===kind)).join('')+select('metric',choices,key)+'</div>'+(top.length?'<div class="table-wrap"><table><thead><tr><th>Rank</th><th class="release">'+cap(kind)+'</th><th>'+esc(choices.find(x=>x[0]===key)[1])+'</th></tr></thead><tbody>'+top.map((o,i)=>'<tr><td class="rank">'+(i+1)+'</td><td class="release"><div class="info">'+cover(o,true)+'<div><strong>'+link(singular(kind),o.id,o.title||o.name)+'</strong><small>'+(isA?esc(o.genre):credits(o))+'</small></div></div></td><td>'+fmt(get(o))+'</td></tr>').join('')+'</tbody></table></div>':empty('No records yet.'))+section('Year-end charts',yearEndView());
}
function yearEndView(){const ys=world.yearEnds;if(!ys.length)return empty('Year-end charts appear after the first full chart year.');const y=ys.find(o=>o.year===view.year)||ys.at(-1);return '<div class="toolbar">'+select('year',ys.map(o=>[o.year,o.year]).reverse(),y.year)+'</div><div class="layout">'+['songs','albums','artists'].map(k=>'<div class="panel"><h3>'+cap(k)+'</h3>'+y[k].slice(0,20).map(([id,pts],i)=>row(k,nameOf(k,id),i+1,compact(pts))).join('')+'</div>').join('')+'</div>'}
function awards(){return title('Awards')+(world.awards.length?world.awards.slice().reverse().map(a=>section(String(a.year),a.winners.map(([name,aid,k,id])=>'<div class="award"><small>'+esc(name)+'</small><strong>'+link(k,id,k==='artist'?artist(aid).name:nameOf(k==='song'?'songs':'albums',id).title)+'</strong><small>'+artistLink(aid)+'</small></div>').join(''))).join(''):empty('The first annual awards are held after the first full chart year.'))}
function industry(){const w=world,latest=w.charts.at(-1),top=w.artists.slice().sort((a,b)=>b.momentum-a.momentum).slice(0,10),tour=w.artists.filter(a=>a.tourUntil>=w.week&&a.tourUntil>0);return title('Industry')+stats([['Weekly streams',compact(w.market.streams)],['Weekly sales',compact(w.market.sales)],['Active tours',fmt(tour.length)],['Active songs',fmt(w.activeSongs.length)]])+'<div class="layout">'+section('Rising artists','<div class="panel">'+top.map((a,i)=>row('artists',a,i+1,(a.momentum>=0?'+':'')+a.momentum.toFixed(2))).join('')+'</div>')+section('On tour','<div class="panel">'+(tour.length?tour.slice(0,15).map(a=>row('artists',a,'','Ends '+wdate(a.tourUntil))).join(''):empty('No active tours.'))+'</div>')+'</div>'+section('Industry activity',events(100))}function settings(){return title('Settings',world.name)+section('World','<div class="panel"><div class="split">'+btn('rename','Rename world')+btn('export','Export backup')+btn('menu','Main menu')+'</div><p class="muted" style="margin-top:12px">Seed: '+esc(world.seed)+' · '+fmt(world.artists.length)+' artists</p></div>')+section('Simulation','<div class="panel"><p><strong>Single market</strong></p><p class="muted">Fixed weekly market: 120M song streams, 180K song sales and 38M radio audience units. Album points use pure sales and track-stream equivalents. All artists remain active.</p><p style="margin-top:10px"><strong>Experimental limits</strong></p><p class="muted">100-year calendar. Independent preview saves; the previous version remains untouched.</p></div>')}
function render(){
 if(busy)return;
 const route=location.hash.slice(1)||'menu',parts=route.split('/'),key=parts[0],id=Number(parts[1]);
 if(['menu','new','load'].includes(key)||!world){if(!world&&!['menu','new','load'].includes(key)){location.hash='menu';return}menu();return}
 if(lastRoute!==route){view={key,page:0,q:'',sort:'',genre:'all',week:null,kind:'songs',year:null,metric:'points'};if(pendingChart){view.week=pendingChart.week;view.kind=pendingChart.kind;pendingChart=null};lastRoute=route;window.scrollTo(0,0)}
 let body;switch(key){case'home':body=home();break;case'charts':body=charts();break;case'artists':case'songs':case'albums':body=directory(key);break;case'artist':body=artist(id)?artistProfile(artist(id)):empty('Artist not found');break;case'song':case'album':body=nameOf(key+'s',id)?releaseProfile(key+'s',nameOf(key+'s',id)):empty('Release not found');break;case'records':body=records();break;case'awards':body=awards();break;case'industry':body=industry();break;case'settings':body=settings();break;default:body=home()}
 const parent=['artist','song','album'].includes(key)?key+'s':key;
 app.innerHTML='<header class="top"><a class="brand" href="#home">Top Spin</a><div class="clock"><span class="clock-date">'+esc(dstr(world.day))+'</span>'+(!world.day?btn('advance','Begin Simulation','data-days="1"',true):[[1,'Day'],[7,'Week'],[28,'4 Weeks'],[365,'Year']].map(([n,t])=>btn('advance',t,'data-days="'+n+'" '+(world.day+n>MAX_DAY?'disabled':''),n===7)).join(''))+'</div><button class="menu-btn" data-act="menu">Main Menu</button></header><nav class="rail">'+nav.map(k=>'<a href="#'+k+'" title="'+cap(k)+'" aria-label="'+cap(k)+'" '+(parent===k?'class="current" aria-current="page"':'')+'>'+icon(k)+'</a>').join('')+'</nav><main class="main">'+body+'</main><span class="version">V0.9.51</span>';
}
let pendingChart=null;
async function runAdvance(days){
 if(busy||!world||world.day+days>MAX_DAY)return;busy=true;
 const overlay=document.createElement('div');overlay.className='busy';overlay.innerHTML='<div><h2>Simulating…</h2><progress max="'+days+'" value="0"></progress><small id="prog">Preparing world</small></div>';document.body.append(overlay);
 try{await sleep();const old=world,copy=structuredClone(old);let left=days;
 while(left){const step=Math.min(left,28);advance(copy,step);left-=step;overlay.querySelector('progress').value=days-left;overlay.querySelector('#prog').textContent=dstr(copy.day);await sleep()}
 if(!validate(copy))throw Error('Simulation validation failed. Previous save retained.');
 overlay.querySelector('#prog').textContent='Saving world';await save(copy,old.rev);world=copy;await refreshMetas();if(view.key==='charts'&&view.week===old.charts.length)view.week=null;
 }catch(e){notify(e.message||'Unable to advance. Previous save retained.')}finally{overlay.remove();busy=false;render()}
}
async function loadWorld(id){const x=await read('worlds',id);if(!validate(x))throw Error('World could not be loaded');world=x;lastRoute='';go('home')}
function confirmDialog(title,message,action,field=null){return new Promise(res=>{dlg.innerHTML='<form method="dialog"><h2>'+esc(title)+'</h2><p>'+esc(message)+'</p>'+(field!==null?'<input id="dialogValue" required maxlength="80" value="'+esc(field)+'">':'')+'<div class="actions"><button value="cancel">Cancel</button><button class="primary" value="ok">'+esc(action)+'</button></div></form>';dlg.showModal();dlg.onclose=()=>res(dlg.returnValue==='ok'?(field!==null?dlg.querySelector('input').value:true):null)})}
function exportWorld(){const blob=new Blob([JSON.stringify(world)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='TopSpin-'+world.name.replace(/[^a-z0-9_-]/gi,'-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)}
function importWorld(){const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{if(!input.files[0])return;const w=JSON.parse(await input.files[0].text());if(!validate(w,true))throw Error('Invalid preview backup');w.id=crypto.randomUUID();w.rev=0;await save(w);await refreshMetas();world=w;go('home');notify('World imported')}catch(e){notify(e.message)}};input.click()}
app.addEventListener('click',async e=>{
 const chart=e.target.closest('[data-chart]');if(chart){pendingChart={week:Number(chart.dataset.chart),kind:chart.dataset.kind};return}
 const b=e.target.closest('[data-act]');if(!b||b.disabled||busy)return;const act=b.dataset.act;
 try{
 switch(act){
 case'advance':return runAdvance(Number(b.dataset.days));
 case'continue':if(metas[0])await loadWorld(metas[0].id);break;
 case'load':await loadWorld(b.dataset.id);break;
 case'delete':if(await confirmDialog('Delete world?','This permanently deletes this preview world.','Delete')){await removeWorld(b.dataset.id);if(world?.id===b.dataset.id)world=null;await refreshMetas();render()}break;
 case'menu':await refreshMetas();go('menu');break;
 case'kind':view.kind=b.dataset.kind;view.page=0;render();break;
 case'week':view.week=Math.max(1,Math.min(world.charts.length,(view.week??world.charts.length)+Number(b.dataset.delta)));render();break;
 case'latest':view.week=null;render();break;
 case'page':view.page=Math.max(0,view.page+Number(b.dataset.delta));render();window.scrollTo(0,0);break;
 case'rename':{const name=await confirmDialog('Rename world','Enter a new world name.','Rename',world.name);if(name?.trim()){const copy=structuredClone(world);copy.name=name.trim().slice(0,80);await save(copy,world.rev);world=copy;await refreshMetas();render()}break}
 case'export':exportWorld();break;
 case'import':importWorld();break;
 }
 }catch(e){notify(e.message)}
});
app.addEventListener('submit',async e=>{if(e.target.id!=='newForm')return;e.preventDefault();if(busy)return;const form=new FormData(e.target),name=String(form.get('name')).trim();if(!name)return;const seed=String(form.get('seed')).trim()||crypto.randomUUID();busy=true;try{const w=createWorld(name,Number(document.querySelector('#population').value),seed);await save(w);await refreshMetas();world=w;lastRoute='';busy=false;go('home')}catch(e){notify(e.message)}finally{busy=false}});
app.addEventListener('change',e=>{const t=e.target;if(t.id==='sort'){view.sort=t.value;view.page=0}else if(t.id==='genre'){view.genre=t.value;view.page=0}else if(t.id==='chartWeek'){view.week=Math.min(world.charts.length,Math.max(1,Math.floor(Number(t.value))||1))}else if(t.id==='metric')view.metric=t.value;else if(t.id==='year')view.year=Number(t.value);else return;render()});
let searchTimer;app.addEventListener('input',e=>{if(e.target.id!=='query')return;clearTimeout(searchTimer);const value=e.target.value,route=location.hash;searchTimer=setTimeout(()=>{if(location.hash!==route)return;view.q=value;view.page=0;render();const q=document.querySelector('#query');q?.focus();q?.setSelectionRange(value.length,value.length)},150)});
window.addEventListener('hashchange',render);
try{db=await openDB();await refreshMetas();if(!location.hash||!['menu','new','load'].includes(location.hash.slice(1)))location.hash='menu';render()}catch(e){app.innerHTML='<div class="menu"><div class="menu-panel"><h2>Could not open preview saves</h2><p>'+esc(e.message)+'</p><button onclick="location.reload()">Retry</button></div></div>'}
