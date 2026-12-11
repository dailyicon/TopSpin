import { dateForDay,dateFormatter } from './calendar.mjs?v=0.9.41';
import { chartDateValue,chartDayFromDate,createChartBrowseState,FIRST_CHART_DAY } from './chart-dates.mjs?v=0.9.41';
import { sampleArtwork,artistViewRoute,fittingTitleSize } from './catalog-view.mjs?v=0.9.41';
import { pointsHistory } from './weekly-points.mjs?v=0.9.41';

export function songViewRoute(song,artist){return 'song/'+encodeURIComponent(artist.name)+'/'+encodeURIComponent(song.title);}
export function songForViewRoute(world,key){
  if(!world||!key.startsWith('song/'))return null;
  const artists=new Map(world.simulation.artists.map(a=>[a.id,a]));
  const song=world.simulation.songs.find(s=>songViewRoute(s,artists.get(s.primaryArtistId))===key);
  return song?{song,artist:artists.get(song.primaryArtistId)}:null;
}
function chartNode(tag,cls='',text=''){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=='')n.textContent=String(text);return n;}
function chartLink(label,route,cls=''){const a=chartNode('a',cls,label);a.setAttribute('href','#'+route);return a;}
function chartCell(tag,text,cls=''){return chartNode(tag,cls,text);}
function chartTable(headers,cls='sample-chart-table'){
  const table=chartNode('table',cls),thead=chartNode('thead'),tr=chartNode('tr'),tbody=chartNode('tbody');
  for(const h of headers){const th=chartCell('th',h);th.scope='col';tr.append(th);}
  thead.append(tr);table.append(thead,tbody);return {table,tbody};
}
export function renderChartDirectory(container){
  const dir=chartNode('nav','chart-directory');dir.setAttribute('aria-label','Charts');
  const link=chartLink('','top-songs','chart-link'),cover=chartNode('span','chart-cover chart-cover-songs'),logo=chartNode('span','chart-logo');
  logo.setAttribute('aria-hidden','true');logo.append(chartNode('span','','TOP'),chartNode('span','','SONGS'));cover.append(logo);link.append(cover,chartNode('span','chart-label','Top Songs'));dir.append(link);container.append(dir);
}
const browse=createChartBrowseState();
export function syncSongChartBrowse(world){browse.sync(world);}
export function renderTopSongs(container,world){
  const section=chartNode('section','sample-chart');section.id='sample-chart';section.setAttribute('aria-label','Top Songs');
  const controls=chartNode('div','chart-date-controls'),prev=chartNode('button','chart-date-arrow','‹'),next=chartNode('button','chart-date-arrow','›'),date=chartNode('input'),latestButton=chartNode('button','time-button','Latest');
  prev.type=next.type=latestButton.type='button';prev.setAttribute('aria-label','Previous chart week');next.setAttribute('aria-label','Next chart week');
  date.type='date';date.min='1901-01-07';date.setAttribute('aria-label','Chart date');controls.append(prev,date,next,latestButton);
  const wrap=chartNode('div','sample-chart-scroll');wrap.id='sample-chart-table';wrap.setAttribute('aria-label','Chart rankings');wrap.setAttribute('role','region');wrap.tabIndex=0;
  section.append(controls,wrap);container.append(section);
  function paint(){
    const {latest,selected}=browse.sync(world);
    prev.disabled=!selected||selected<=FIRST_CHART_DAY;next.disabled=!selected||selected>=latest;latestButton.disabled=!selected||selected===latest;
    date.disabled=!latest;date.max=chartDateValue(latest);date.value=chartDateValue(selected);
    wrap.replaceChildren();wrap.hidden=!selected;
    if(!selected)return;
    const rows=pointsHistory(world).chart(selected),{table,tbody}=chartTable(['Rank','Move','Song','Peak','Wks','Points']);
    const artists=new Map(world.simulation.artists.map(a=>[a.id,a])),songs=new Map(world.simulation.songs.map(s=>[s.id,s]));
    for(const row of rows){
      const tr=chartNode('tr'),rank=chartCell('th',row.rank,'sample-rank');rank.scope='row';
      const type=row.move==='NEW'?'new':row.move==='RE'?'return':row.move.startsWith('↑')?'up':row.move.startsWith('↓')?'down':'steady';
      const artist=artists.get(row.artistId),song=songs.get(row.songId),release=chartNode('td','sample-release'),layout=chartNode('span','sample-release-layout'),details=chartNode('span','sample-release-details');
      details.append(chartLink(row.title,songViewRoute(song,artist),'sample-title'),chartLink(row.artist,artistViewRoute(artist),'sample-artist'));
      layout.append(sampleArtwork(row.title),details);release.append(layout);
      tr.append(rank,chartCell('td',row.move,'sample-movement movement-'+type),release,...[row.peak,row.weeks,row.points].map(n=>chartCell('td',n,'sample-number')));tbody.append(tr);
    }
    wrap.append(table);fitChartTitles(container);
  }
  prev.addEventListener('click',()=>{if(!prev.disabled){browse.choose(world,browse.sync(world).selected-7);paint();}});
  next.addEventListener('click',()=>{if(!next.disabled){browse.choose(world,browse.sync(world).selected+7);paint();}});
  latestButton.addEventListener('click',()=>{browse.latest(world);paint();});
  date.addEventListener('change',()=>{const d=chartDayFromDate(date.value,browse.sync(world).latest);if(d!==null)browse.choose(world,d);paint();});
  paint();
}
export function fitChartTitles(container){
  if(!container.querySelectorAll||!document.createRange)return;
  for(const title of container.querySelectorAll('.sample-title')){
    title.style.removeProperty('font-size');const width=title.getBoundingClientRect().width;
    if(!width)continue;
    const base=parseFloat(window.getComputedStyle(title).fontSize),range=document.createRange();range.selectNodeContents(title);
    const size=fittingTitleSize(base,px=>{title.style.fontSize=px+'px';return range.getBoundingClientRect().width<=width+.01;});
    title.style.fontSize=size+'px';
  }
}
export function renderSongPoints(container,world,song,artist){
  const artistLine=chartNode('p','song-history-name');artistLine.append(chartLink(artist.name,artistViewRoute(artist)));container.append(artistLine);
  const rows=pointsHistory(world).song(song.id);
  if(!rows.length)return;
  const wrap=chartNode('div','test-catalog-scroll'),{table,tbody}=chartTable(['Date','Rank','Points'],'test-catalog-table');
  for(const row of [...rows].reverse()){
    const tr=chartNode('tr');tr.append(chartCell('td',dateFormatter.format(dateForDay(row.day))),chartCell('td',row.rank??'—'),chartCell('td',row.points));tbody.append(tr);
  }
  wrap.append(table);container.append(wrap);
}
