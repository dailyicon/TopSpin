// Artwork and directory layout adapted from the preserved V0.9.36 interface.
export function fillPlaceholderCover(cover,title) {
  if(cover.dataset.placeholderName===title)return;
  cover.dataset.placeholderName=title;
  const text=document.createElement('span');text.className='placeholder-cover-text';
  text.textContent=title;cover.replaceChildren(text);
}
function sampleArtwork(title,className='sample-artwork') {
  const cover=document.createElement('span');cover.className=className+' placeholder-cover';
  cover.setAttribute('aria-hidden','true');fillPlaceholderCover(cover,title);
  return cover;
}
// Cache per cover node. A new text node, changed dimensions or newly loaded
// fonts invalidates the measurement; hidden covers are never cached.
let artworkFits=new WeakMap();
export function invalidateArtworkFits(){artworkFits=new WeakMap();}
// Fit both dimensions, allowing centered multi-line names and keeping the
// square's dimensions independent of the length of its text.
export function fitPlaceholderCovers(container) {
  if(!container.querySelectorAll)return;
  for(const cover of container.querySelectorAll('.placeholder-cover')){
    const width=cover.clientWidth,height=cover.clientHeight;
    if(!width||!height)continue;
    const text=cover.querySelector('.placeholder-cover-text');
    if(!text)continue;
    const cached=artworkFits.get(cover);
    if(cached&&cached.text===text&&cached.width===width&&cached.height===height&&text.style.fontSize===cached.size)continue;
    const base=Math.min(34,Math.floor(width*2.4)/10);
    // With emergency word breaking disabled, a long word may overflow
    // horizontally. Measure the real text (not just its fixed-width box).
    // Fit the whole name at one font size, allowing breaks between words.
    const range=document.createRange();
    range.selectNodeContents(text);
    const size=fittingTitleSize(base,px=>{
      text.style.fontSize=px+'px';
      const box=text.getBoundingClientRect();
      const ink=range.getBoundingClientRect();
      return ink.width<=box.width+.01 && box.height<=height*.84;
    });
    text.style.fontSize=size+'px';
    artworkFits.set(cover,{text,width,height,size:text.style.fontSize});
  }
}
// Find the largest fitting font size on a 0.1px grid, measured with the
// actual browser font. Keep the original size whenever it already fits.
export function fittingTitleSize(baseSize,fits) {
  if(fits(baseSize))return baseSize;
  let lo=1,hi=Math.max(1,Math.floor(baseSize*10)),best=1;
  while(lo<=hi){
    const mid=Math.floor((lo+hi)/2);
    if(fits(mid/10)){best=mid;lo=mid+1;}else hi=mid-1;
  }
  return best/10;
}

const artistOrder=new Intl.Collator('en-US',{numeric:true,sensitivity:'base'});
export function artistViewRoute(artist){return 'artist/'+encodeURIComponent(artist.name);}
export function artistForViewRoute(state,key){return state?.artists.find(artist=>artistViewRoute(artist)===key);}
export function renderArtistGrid(container,artists){
  const grid=document.createElement('div');grid.className='catalog-directory';grid.setAttribute('aria-label','Artists');
  for(const artist of [...artists].sort((a,b)=>artistOrder.compare(a.name,b.name))){
    const tile=document.createElement('div');tile.className='catalog-tile';
    const link=document.createElement('a');link.className='catalog-link';link.setAttribute('href','#'+artistViewRoute(artist));
    const title=document.createElement('span');title.className='catalog-title';title.textContent=artist.name;
    link.append(sampleArtwork(artist.name,'catalog-cover'),title);tile.append(link);grid.append(tile);
  }
  container.append(grid);
}

export function songViewRoute(song,artist){return 'song/'+encodeURIComponent(artist.name)+'/'+encodeURIComponent(song.title);}
export function songForViewRoute(state,key){
  if(!state||!key.startsWith('song/'))return null;
  const artists=new Map(state.artists.map(a=>[a.id,a]));
  const song=state.songs.find(s=>songViewRoute(s,artists.get(s.primaryArtistId))===key);
  return song?{song,artist:artists.get(song.primaryArtistId)}:null;
}
export function renderSongGrid(container,state,artist=null){
  const artists=new Map(state.artists.map(a=>[a.id,a]));
  const songs=state.songs.filter(s=>!artist||s.primaryArtistId===artist.id).sort((a,b)=>artistOrder.compare(a.title,b.title)||artistOrder.compare(artists.get(a.primaryArtistId).name,artists.get(b.primaryArtistId).name)||a.id.localeCompare(b.id));
  if(!songs.length)return;
  const grid=document.createElement('div');grid.className='catalog-directory'+(artist?' discography-grid':'');grid.setAttribute('aria-label','Songs');
  for(const song of songs){
    const owner=artists.get(song.primaryArtistId);
    const tile=document.createElement('div');tile.className='catalog-tile';
    const link=document.createElement('a');link.className='catalog-link';link.setAttribute('href','#'+songViewRoute(song,owner));
    const title=document.createElement('span');title.className='catalog-title';title.textContent=song.title;
    link.append(sampleArtwork(song.title,'catalog-cover'),title);tile.append(link);
    if(!artist){
      const name=document.createElement('a');name.className='catalog-artist';name.setAttribute('href','#'+artistViewRoute(owner));name.textContent=owner.name;tile.append(name);
    }
    grid.append(tile);
  }
  container.append(grid);
}
