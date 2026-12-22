// Top Spin 0.9.51: disposable, deterministic experimental model.
export const VERSION=1, START=Date.UTC(1901,0,1), DAY=86400000, MAX_DAY=36525;
export const date=d=>d?new Date(START+(d-1)*DAY).toISOString().slice(0,10):'Pre-Launch';
export const chartDate=w=>date(w*7);
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function rand(w){w.rng=(w.rng+0x6D2B79F5)>>>0;let t=w.rng;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}
const n=(w,a,b)=>a+Math.floor(rand(w)*(b-a+1));
const pick=(w,a)=>a[n(w,0,a.length-1)];
const noise=w=>(rand(w)+rand(w)+rand(w)+rand(w)-2);
const first='Ava Milo Ellis Nova June Roman Aria Theo Lyra Juno Luka Iris Maya Nico Wren Felix Ivy Sloane Eli Celeste Atlas Remy Quinn River Simone Luca Eden Maren Micah Jules Hazel Rowan Cleo Opal Ezra Lila Levi Mira Jett Alina Soren Vera Noa Skye Kai Freya Rio Amara Dorian Nina Veda Orion Ren Sasha Tess Zoya Jasper'.split(' ');
const last='Vale Banks Reed Lane Monroe Bloom Hayes Wilde North Fox Voss Hart Rivers Wells Cross Lake Bell Rose Grey Lux West Day Archer Snow Moss Stone Vega Rhodes Sol Wills Finch Dawn Blake Dell Ash Keene Blue Nash Pierce Faye Shaw Flint Brooks Silver Ray Ford Moon Wren Wolfe Storm Hale Locke Page Frost Sage Knox Pearl'.split(' ');
const adj='After Midnight Silent Golden Wild Electric Velvet Broken Blue Ordinary Lonely Sacred Paper Summer Winter Empty Distant Neon Opal Silver Slow Infinite Strange Soft Northern Southern Secret Last First Quiet Crimson Faded Open Lost Little Endless Modern Tender Early Heavy Sweet Dark'.split(' ');
const nouns='Dreams Light Motion Heart City Fire Echoes Water Gravity Waves Stars Home Horizon Night Time Air Memories Weather Glass Heaven Days Ocean Roads Shadows Garden Sleep Letters Dreams Radio Room Rain Roses Color Sparks Moon Sun Tide Hours Ghosts River Noise Signals Sky World Silence'.split(' ');
const phrases=['Come Back','All I Know','Stay With Me','On My Own','Take It Slow','Somewhere Else','Nothing Left','Here We Go','Out of Time','Never Again','For the First Time','Under the Sun','I Remember','No Way Home','In Between','A Little Longer','Let It Go','We Were Young','Only You','Just Like That','Far From Here','When It Ends','The Other Side','Everything Changes','Out of the Blue','One More Night','Say My Name','Don’t Look Down','How It Feels','Make It Last','Back to You','Every Now and Then'];
const genres=['Pop','Rock','R&B','Dance','Indie','Soul','Country','Hip-hop','Jazz','Folk','Electronic','Alternative'];
export function createWorld(name,size=1000,seed=name){
 if(![100,250,500,1000].includes(size))throw Error('Invalid population');
 const w={version:VERSION,id:globalThis.crypto?.randomUUID?.()??String(Date.now())+'-'+Math.random(),name:String(name).trim().slice(0,80)||'My World',seed:String(seed),created:Date.now(),rng:hash(seed),day:0,week:0,artists:[],songs:[],albums:[],activeSongs:[],activeAlbums:[],charts:[],awards:[],events:[],yearEnds:[],yearSong:{},yearAlbum:{},yearArtist:{},market:{streams:120000000,sales:180000,radio:38000000},rev:0};
 const taken=new Set();
 for(let i=0;i<size;i++){
  let name;do{name=rand(w)<.12?'The '+pick(w,last)+pick(w,['s',' Collective',' Society',' Club']):pick(w,first)+' '+pick(w,last)}while(taken.has(name));taken.add(name);
  const pop=clamp(8+Math.pow(rand(w),3.1)*75+noise(w)*5,3,95);
  w.artists.push({id:i,name,genre:pick(w,genres),type:name.startsWith('The ')?'Group':'Solo',pop,base:pop,talent:clamp(45+noise(w)*23,12,92),loyalty:rand(w),momentum:0,era:0,nextSingle:rand(w)<.14?1:n(w,2,52),nextAlbum:n(w,8,110),tourUntil:0,boost:0,songs:[],albums:[],stats:{entries:0,top10:0,no1:0,weeks1:0,albumEntries:0,albumNo1:0,albumWeeks1:0,points:0,awards:0},history:[],color:n(w,0,15),used:{},eraMood:0});
 }
 return w;
}
function title(w,a,isAlbum=false){
 let t;for(let i=0;i<200;i++){
  t=rand(w)<.27?pick(w,phrases):pick(w,adj)+' '+pick(w,nouns);
  if(!a.used[t]){a.used[t]=1;return t}
 }
 t=(isAlbum?'Volume ':'Track ')+(a.songs.length+a.albums.length+1);a.used[t]=1;return t;
}
function event(w,type,a,detail){w.events.push([w.week,type,a.id,detail,w.day]);if(w.events.length>3000)w.events.splice(0,500)}
function releaseSong(w,a,albumId=null,feature=false){
 const q=clamp(a.talent+noise(w)*32+n(w,-9,9)+a.eraMood*7,8,99), style=rand(w), longevity=.84+rand(w)*.13;
 let feat=null;if(feature&&rand(w)<.13){feat=n(w,0,w.artists.length-2);if(feat>=a.id)feat++}
 const s={id:w.songs.length,a:a.id,feat,title:title(w,a),day:w.day,week:w.week,album:albumId,quality:q,longevity,heat:0,life:0,color:a.color,style,viralUntil:0,peak:0,weeks:0,weeks1:0,points:0,streams:0,sales:0,radio:0,h:[]};
 const popularity=(a.pop+(feat===null?0:w.artists[feat].pop*.2));
 s.heat=(.65+ Math.pow(popularity/40,1.5))*(.45+q/72)*(.45+rand(w)*1.3)*(feature?1.1:.38);
 if(rand(w)<.022)s.heat*=3+rand(w)*3;
 w.songs.push(s);a.songs.push(s.id);w.activeSongs.push(s.id);return s;
}
function releaseAlbum(w,a){
 a.era++;a.eraMood=noise(w);const id=w.albums.length,titleText=title(w,a,true);
 const b={id,a:a.id,title:titleText,day:w.day,week:w.week,tracks:[],quality:clamp(a.talent+noise(w)*23,8,98),heat:(.4+Math.pow(a.pop/42,1.45))*(.5+rand(w)),longevity:.88+rand(w)*.10,color:n(w,0,15),style:rand(w),peak:0,weeks:0,weeks1:0,points:0,streams:0,sales:0,radio:0,h:[]};
 w.albums.push(b);a.albums.push(id);w.activeAlbums.push(id);
 // Include a recent standalone lead single where possible, without double-counting.
 const prior=a.songs.length?w.songs[a.songs.at(-1)]:null;
 if(prior&&prior.album===null&&w.week-prior.week<=26){prior.album=id;b.tracks.push(prior.id)}
 const count=n(w,5,10);
 for(let i=b.tracks.length;i<count;i++){const s=releaseSong(w,a,id,i===0);s.color=b.color;s.style=b.style;b.tracks.push(s.id)}
 a.nextAlbum=w.week+n(w,85,190);a.nextSingle=Math.max(a.nextSingle,w.week+n(w,8,20));
 if(rand(w)<.45){a.tourUntil=w.week+n(w,8,26);event(w,'Tour',a,titleText+' Tour')}
 event(w,'Album',a,titleText);
}
function releaseDay(w){
 const week=Math.floor((w.day-1)/7)+1;w.week=week;
 for(const a of w.artists){
  if(a.nextAlbum===week)releaseAlbum(w,a);
  else if(a.nextSingle===week){let s=releaseSong(w,a,null,true);a.nextSingle=week+n(w,13,35);if(a.pop<18)a.nextSingle+=n(w,6,20);if(a.albums.length&&rand(w)<.3){const b=w.albums[a.albums.at(-1)];if(week-b.week<40){s.album=b.id;s.color=b.color;s.style=b.style;b.tracks.push(s.id)}}}
  if(rand(w)<.004){a.boost=3+n(w,1,5);event(w,'Performance',a,pick(w,['Televised performance','Festival appearance','Promotional campaign','Live session']))}
 }
}
function updateSong(w,s){
 const a=w.artists[s.a],age=w.week-s.week;
 const promotion=(a.tourUntil>=w.week?1.14:1)*(a.boost>0?1.22:1);
 if(age>0){
  s.heat*=s.longevity*(.92+rand(w)*.18);
  if(age<15&&rand(w)<.09)s.heat*=1.25+rand(w)*.65;
  if(age>2&&age<34&&rand(w)<.002){s.heat*=2.4+rand(w)*3;s.viralUntil=w.week+n(w,3,12);event(w,'Breakthrough',a,s.title)}
 }
 const tail=.0015*(1+a.pop/80)*(s.quality/50);
 const demand=(s.heat+tail)*promotion*(1+(s.viralUntil>=w.week?.35:0));
 const streams=demand*(.58+s.quality/125)*(.89+rand(w)*.22);
 const radio=demand*(.4+s.quality/95)*(.78+rand(w)*.44)*(age<2?.76:1);
 const sales=demand*(.58+a.loyalty)*Math.max(.35,1.65/(age+1)**.27)*(.8+rand(w)*.4);
 s.life=age;return {id:s.id,streams,radio,sales};
}
function distribute(rows,market,kind){
 let totalS=0,totalR=0,totalU=0;for(const x of rows){totalS+=x.streams;totalR+=x.radio;totalU+=x.sales}
 for(const x of rows){
  x.streams=Math.round(x.streams/(totalS||1)*market.streams);
  x.radio=Math.round(x.radio/(totalR||1)*market.radio);
  x.sales=Math.round(x.sales/(totalU||1)*market.sales);
  x.points=kind==='songs'?Math.round(x.streams/1500+x.radio/5000+x.sales):Math.round(x.sales+x.streams/1500);
 }
 rows.sort((a,b)=>b.points-a.points||a.id-b.id);
}
function accumulate(w,rows,items,kind){
 const top=[];for(let i=0;i<rows.length;i++){
  const x=rows[i],s=items[x.id];s.points+=x.points;s.streams+=x.streams;s.radio+=x.radio;s.sales+=x.sales;
  const aa=w.artists[s.a],yearMap=kind==='songs'?w.yearSong:w.yearAlbum;
  yearMap[x.id]=(yearMap[x.id]||0)+x.points;
  if(kind==='songs'){aa.stats.points+=x.points;w.yearArtist[s.a]=(w.yearArtist[s.a]||0)+x.points}
  if(i>=100)continue;
  const rank=i+1,first=s.weeks===0,priorPeak=s.peak;s.weeks++;s.peak=priorPeak?Math.min(priorPeak,rank):rank;
  if(rank===1)s.weeks1++;
  const st=aa.stats;
  if(kind==='songs'){
   if(first)st.entries++;
   if(rank<=10&&(!priorPeak||priorPeak>10))st.top10++;
   if(rank===1&&priorPeak!==1)st.no1++;
   if(rank===1)st.weeks1++;
  }else{if(first)st.albumEntries++;if(rank===1&&priorPeak!==1)st.albumNo1++;if(rank===1)st.albumWeeks1++}
  s.h.push([w.week,rank,x.points]);top.push([x.id,x.points,x.streams,x.radio,x.sales,s.peak,s.weeks]);
 }
 return top;
}
function topIds(obj,count){return Object.entries(obj).sort((a,b)=>b[1]-a[1]||Number(a[0])-Number(b[0])).slice(0,count).map(([id,p])=>[Number(id),p])}
function yearEnd(w){
 const year=Number(chartDate(w.week).slice(0,4));
 const songs=topIds(w.yearSong,100),albums=topIds(w.yearAlbum,100),artists=topIds(w.yearArtist,100);
 w.yearEnds.push({year,songs,albums,artists});
 const best=(list,items)=>list.slice(0,12).map(([id,p])=>({id,score:Math.log1p(p)+items[id].quality/85+rand(w)*.8})).sort((a,b)=>b.score-a.score)[0]?.id;
 const s=best(songs,w.songs),b=best(albums,w.albums),a=artists[0]?.[0];
 const winners=[['Song of the Year',s===undefined?null:w.songs[s].a,'song',s],['Album of the Year',b===undefined?null:w.albums[b].a,'album',b],['Artist of the Year',a,'artist',a]].filter(x=>x[1]!=null);
 for(const x of winners){w.artists[x[1]].stats.awards++;w.artists[x[1]].boost=8}
 w.awards.push({year,winners});w.yearSong={};w.yearAlbum={};w.yearArtist={};
 for(const a of w.artists)a.history.push([year,Math.round(a.pop*10)/10,a.stats.points,a.stats.no1]);
}
function chartWeek(w){
 w.week=Math.floor(w.day/7);
 // Occasional catalog rediscovery, with bounded sampling rather than scanning all history.
 const live=new Set(w.activeSongs);
 if(w.songs.length>100&&rand(w)<.7){
  for(let j=0;j<3;j++){const s=w.songs[n(w,0,w.songs.length-1)];if(!live.has(s.id)&&w.week-s.week>55&&rand(w)<.45){s.heat=.15+rand(w)*1.8;s.viralUntil=w.week+n(w,3,8);live.add(s.id);w.activeSongs.push(s.id);event(w,'Rediscovery',w.artists[s.a],s.title)}}
 }
 const rows=w.activeSongs.map(id=>updateSong(w,w.songs[id]));
 distribute(rows,w.market,'songs');
 const songs=accumulate(w,rows,w.songs,'songs');
 const songRows=new Map(rows.map(r=>[r.id,r]));
 const activeB=new Set(w.activeAlbums);
 for(const r of rows.slice(0,200)){const id=w.songs[r.id].album;if(id!==null&&id!==undefined&&!activeB.has(id)){activeB.add(id);w.activeAlbums.push(id)}}
 const albumRows=w.activeAlbums.map(id=>{
  const b=w.albums[id],a=w.artists[b.a],age=w.week-b.week;if(age>0)b.heat*=b.longevity*(.94+rand(w)*.12);
  const trackStreams=b.tracks.reduce((sum,sid)=>sum+(songRows.get(sid)?.streams||0),0);
  return {id,streams:trackStreams,radio:0,sales:(b.heat+.0008)*(1+a.loyalty)*(a.tourUntil>=w.week?1.25:1)*(age===0?2:1)};
 });
 // Album equivalents are a separate stable pure-sales market plus actual track streams.
 let total=albumRows.reduce((s,x)=>s+x.sales,0);
 for(const r of albumRows){r.sales=Math.round(r.sales/(total||1)*65000);r.points=r.sales+Math.round(r.streams/1500)}
 albumRows.sort((a,b)=>b.points-a.points||a.id-b.id);
 const albums=accumulate(w,albumRows,w.albums,'albums');
 w.charts.push({songs,albums});
 const perf=new Map();for(let i=0;i<songs.length;i++){const s=w.songs[songs[i][0]];perf.set(s.a,(perf.get(s.a)||0)+(1-i/100));if(s.feat!==null)perf.set(s.feat,(perf.get(s.feat)||0)+.25*(1-i/100))}
 for(const a of w.artists){
  const p=perf.get(a.id)||0;
  a.momentum=clamp(a.momentum*.93+p*.11+noise(w)*.035,-1.5,2.5);
  a.pop=clamp(a.pop+(a.base-a.pop)*.006+(a.momentum-.15)*.42+noise(w)*.46+(a.tourUntil>=w.week?.065:0),2,100);
  // Long-run shifts in baseline permit new stars and declines without scripted careers.
  if(rand(w)<.009)a.base=clamp(a.base+noise(w)*11,3,94);
  if(a.boost>0)a.boost--;
 }
 w.activeSongs=w.activeSongs.filter(id=>{const s=w.songs[id];return w.week-s.week<24||s.heat>.014&&w.week-s.week<220||s.viralUntil>=w.week});
 w.activeAlbums=w.activeAlbums.filter(id=>{const b=w.albums[id];return w.week-b.week<34||b.heat>.014&&w.week-b.week<260||b.tracks.some(sid=>songRows.has(sid))});
 if(chartDate(w.week).slice(0,4)!==chartDate(w.week+1).slice(0,4))yearEnd(w);
}
export function advance(w,days){
 if(!Number.isInteger(days)||days<1||w.day+days>MAX_DAY)throw Error('Invalid time advance');
 for(let i=0;i<days;i++){w.day++;if((w.day-1)%7===0)releaseDay(w);if(w.day%7===0)chartWeek(w)}
 w.week=Math.ceil(w.day/7);return w;
}
export function rankAt(item,week){let low=0,high=item.h.length-1;while(low<=high){const m=(low+high)>>1,v=item.h[m];if(v[0]===week)return v[1];if(v[0]<week)low=m+1;else high=m-1}return 0}
export function movement(item,week,rank){const before=rankAt(item,week-1);return before?before-rank:item.h[0]?.[0]===week?'NEW':'RE'}
export function validate(w,deep=false){
 if(!w||w.version!==VERSION||typeof w.name!=='string'||typeof w.id!=='string'||!Number.isInteger(w.day)||w.day<0||w.day>MAX_DAY||!Number.isInteger(w.rng)||!Array.isArray(w.artists)||![100,250,500,1000].includes(w.artists.length)||!Array.isArray(w.songs)||!Array.isArray(w.albums)||!Array.isArray(w.charts)||w.charts.length!==Math.floor(w.day/7)||!Array.isArray(w.awards)||!Array.isArray(w.events)||!Array.isArray(w.yearEnds)||!Array.isArray(w.activeSongs)||!Array.isArray(w.activeAlbums)||!w.market||!w.yearSong||!w.yearAlbum||!w.yearArtist)return false;
 if(!deep)return true;
 if(w.artists.some((a,i)=>a.id!==i||typeof a.name!=='string'||!Number.isFinite(a.pop)||a.pop<0||a.pop>100||!Array.isArray(a.songs)||!Array.isArray(a.albums)||!a.stats||!a.used||!Array.isArray(a.history)||a.songs.some(id=>w.songs[id]?.a!==i)||a.albums.some(id=>w.albums[id]?.a!==i)))return false;
 for(const [items,kind] of [[w.songs,'songs'],[w.albums,'albums']]){
  for(let i=0;i<items.length;i++){const x=items[i];if(x.id!==i||!w.artists[x.a]||typeof x.title!=='string'||!Number.isFinite(x.points)||!Array.isArray(x.h)||x.h.length!==x.weeks||x.day>w.day||x.h.some((r,j)=>r[0]>w.charts.length||r[1]<1||r[1]>100||j&&r[0]<=x.h[j-1][0]))return false;if(kind==='songs'&&x.album!==null&&!w.albums[x.album])return false;if(kind==='albums'&&(!Array.isArray(x.tracks)||x.tracks.some(s=>w.songs[s]?.album!==i)))return false}
  for(let i=0;i<w.charts.length;i++){const rows=w.charts[i][kind];if(!Array.isArray(rows)||rows.length>100||new Set(rows.map(r=>r[0])).size!==rows.length||rows.some((r,j)=>!items[r[0]]||r[1]<0||j&&r[1]>rows[j-1][1]||rankAt(items[r[0]],i+1)!==j+1))return false}
 }
 return w.activeSongs.every(i=>!!w.songs[i])&&w.activeAlbums.every(i=>!!w.albums[i]);
}
