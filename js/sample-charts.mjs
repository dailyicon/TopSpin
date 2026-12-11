// Temporary display-only chart fixtures. Never imported by the simulation or save modules.
const artists = ['Mara Vale','June Arcade','The Silver Hours','Ellis Monroe','Nova Lane','Cassian Reed','Violet Coast','Indigo Sunday','Romy West','The Glass District','Sienna Grey','August Blue','Jasper Wilde','Luna Harbor','Nico Ames','The Amber Lights','Ruby North','Milo Rivers','Dahlia Rose','Atlas Park','Cleo Stone','Orion James','The Paper Hearts','Ivy Saint','Theo Rain','Aster Moon','Lola Finch','Sage Ellis','Arden Fox','The Velvet Club'];
const songTitles = ['Midnight Avenue','Golden Hour','Electric Heart','Paradise Lost','After the Rain','City Lights','Blue Horizon','Wildflower','Velvet Sky','Paper Moon','Strangers Again','Neon Nights','A Little Longer','Somewhere Tonight','Quiet Thunder','Over and Over','Nothing Left','The Other Side','Half a Heart','Never Let Go'];
const albumTitles = ['Mirage','The Golden Age','After Hours','Blue','Neon City','Soft Focus','Northbound','The Long Way Home','In Between','All the Colors','The Last Summer','Open Water','A Place to Begin','Daydreams','Silver Lining','Out of Time','The Quiet Season','Letters to Nowhere','Parallel Lines','Nightfall'];
const adjectives = ['Silent','Golden','Electric','Velvet','Northern','Fading','Midnight','Wild','Silver','Endless','Broken','Secret','Autumn','Distant','Lost','Sapphire','Paper','Summer','Crystal','Crimson'];
const songNouns = ['Dreams','Echoes','Hearts','Lights','Waves','Roads','Stars','Memories','Shadows','Skies'];
const albumNouns = ['Worlds','Stories','Seasons','Horizons','Visions','Portraits','Days','Nights','Places','Rivers'];
export function sampleChart(kind) {
  if (kind !== 'hot-100' && kind !== 'top-200') return [];
  const album = kind === 'top-200', count = album ? 200 : 100;
  const titles = album ? albumTitles : songTitles, nouns = album ? albumNouns : songNouns;
  // A deterministic permutation gives each continuing entry a unique previous rank.
  const previous = Array.from({length:count},(_,i)=>i+1);
  for(let i=0;i<count-1;i+=7) [previous[i],previous[i+1]]=[previous[i+1],previous[i]];
  const rows = Array.from({length:count},(_,i)=>{
    const rank=i+1, isNew=i%17===5, isReturn=i%31===20&&!isNew;
    const prior=isNew?'NEW':isReturn?'RE':previous[i];
    const weeks=isNew?1:2+(i*7+rank%3)%39;
    const peak=isNew?rank:Math.max(1,Math.min(rank,typeof prior==='number'?prior:rank)-i%7);
    const title=titles[i] ?? adjectives[Math.floor((i-titles.length)/nouns.length)]+' '+nouns[(i-titles.length)%nouns.length];
    return {rank,prior,title,artist:artists[(i*7+(album?3:0))%artists.length],peak,weeks,points:Math.round((album?2400:950)/Math.pow(1+i/9,.72))};
  });
  // Keep sample points strictly decreasing, independent of actual chart calculations.
  for(let i=1;i<rows.length;i++) rows[i].points=Math.min(rows[i].points,rows[i-1].points-1);
  return rows;
}
export function chartMovement(rank,prior) {
  if(prior==='NEW') return {type:'new',text:'NEW',label:'New entry'};
  if(prior==='RE') return {type:'return',text:'RE',label:'Re-entry'};
  const change=prior-rank;
  if(change>0) return {type:'up',text:'↑ '+change,label:'Up '+change+(change===1?' position':' positions')};
  if(change<0) return {type:'down',text:'↓ '+Math.abs(change),label:'Down '+Math.abs(change)+(change===-1?' position':' positions')};
  return {type:'steady',text:'—',label:'No change'};
}
function sampleArtwork() {
  const cover=document.createElement('span');cover.className='sample-artwork';
  cover.setAttribute('aria-hidden','true');
  const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
  for(const [key,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.45','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(key,value);
  const path=document.createElementNS(ns,'path');path.setAttribute('d','M9 18V5l12-3v13 M9 8l12-3');svg.append(path);
  for(const [cx,cy] of [[6,18],[18,15]]){
    const ellipse=document.createElementNS(ns,'ellipse');
    for(const [key,value] of Object.entries({cx,cy,rx:3,ry:2}))ellipse.setAttribute(key,String(value));
    svg.append(ellipse);
  }
  cover.append(svg);return cover;
}
export function renderSampleChart(container,kind) {
  const album=kind==='top-200';
  const rows=sampleChart(kind);
  const table=document.createElement('table');
  table.className='sample-chart-table';
  table.setAttribute('aria-label',album?'Top 200 sample chart':'Hot 100 sample chart');
  const head=document.createElement('thead'), header=document.createElement('tr');
  for(const label of ['Rank','Move',album?'Album':'Song','Peak','Wks','Points']){
    const th=document.createElement('th'); th.scope='col'; th.textContent=label; header.append(th);
  }
  head.append(header); table.append(head);
  const body=document.createElement('tbody');
  for(const entry of rows){
    const row=document.createElement('tr');
    const rank=document.createElement('th');rank.scope='row';rank.className='sample-rank';rank.textContent=entry.rank;row.append(rank);
    const movement=chartMovement(entry.rank,entry.prior);
    const move=document.createElement('td');move.className='sample-movement movement-'+movement.type;
    move.textContent=movement.text;move.setAttribute('aria-label',movement.label);move.title=movement.label;row.append(move);
    const release=document.createElement('td');release.className='sample-release';
    const name=document.createElement('span');name.className='sample-title';name.textContent=entry.title;
    const artist=document.createElement('span');artist.className='sample-artist';artist.textContent=entry.artist;
    const details=document.createElement('span');details.className='sample-release-details';details.append(name,artist);
    const layout=document.createElement('span');layout.className='sample-release-layout';
    layout.append(sampleArtwork(),details);release.append(layout);row.append(release);
    for(const value of [entry.peak,entry.weeks,entry.points]){
      const td=document.createElement('td');td.className='sample-number';td.textContent=value.toLocaleString('en-US');row.append(td);
    }
    body.append(row);
  }
  table.append(body);container.replaceChildren(table);
}
