// Temporary display-only chart fixtures. Never imported by the simulation or save modules.
const songEntries = [
  ["Blank Space","Taylor Swift"],
  ["Single Ladies (Put a Ring on It)","Beyoncé"],
  ["Like a Prayer","Madonna"],
  ["Umbrella","Rihanna"],
  ["Bad Romance","Lady Gaga"],
  ["Blinding Lights","The Weeknd"],
  ["7 Rings","Ariana Grande"],
  ["Toxic","Britney Spears"],
  ["Bad Guy","Billie Eilish"],
  ["Firework","Katy Perry"],
  ["Locked Out of Heaven","Bruno Mars"],
  ["God's Plan","Drake"],
  ["Shape of You","Ed Sheeran"],
  ["Rolling in the Deep","Adele"],
  ["We Belong Together","Mariah Carey"],
  ["Billie Jean","Michael Jackson"],
  ["I Wanna Dance with Somebody (Who Loves Me)","Whitney Houston"],
  ["Yellow","Coldplay"],
  ["Dancing Queen","ABBA"],
  ["Bohemian Rhapsody","Queen"],
  ["Cruel Summer","Taylor Swift"],
  ["Halo","Beyoncé"],
  ["Vogue","Madonna"],
  ["Diamonds","Rihanna"],
  ["Poker Face","Lady Gaga"],
  ["Save Your Tears","The Weeknd"],
  ["Into You","Ariana Grande"],
  ["...Baby One More Time","Britney Spears"],
  ["Birds of a Feather","Billie Eilish"],
  ["Teenage Dream","Katy Perry"],
  ["Just the Way You Are","Bruno Mars"],
  ["Hotline Bling","Drake"],
  ["Thinking Out Loud","Ed Sheeran"],
  ["Someone Like You","Adele"],
  ["Fantasy","Mariah Carey"],
  ["Beat It","Michael Jackson"],
  ["I Will Always Love You","Whitney Houston"],
  ["Fix You","Coldplay"],
  ["Mamma Mia","ABBA"],
  ["Don't Stop Me Now","Queen"],
  ["Love Story","Taylor Swift"],
  ["Formation","Beyoncé"],
  ["Hung Up","Madonna"],
  ["Only Girl (In the World)","Rihanna"],
  ["Born This Way","Lady Gaga"],
  ["The Hills","The Weeknd"],
  ["No Tears Left to Cry","Ariana Grande"],
  ["Gimme More","Britney Spears"],
  ["Happier Than Ever","Billie Eilish"],
  ["Roar","Katy Perry"],
  ["Grenade","Bruno Mars"],
  ["One Dance","Drake"],
  ["Perfect","Ed Sheeran"],
  ["Hello","Adele"],
  ["Hero","Mariah Carey"],
  ["Smooth Criminal","Michael Jackson"],
  ["How Will I Know","Whitney Houston"],
  ["Viva la Vida","Coldplay"],
  ["Take a Chance on Me","ABBA"],
  ["Somebody to Love","Queen"],
  ["Anti-Hero","Taylor Swift"],
  ["Break My Soul","Beyoncé"],
  ["Don't Tell Me","Madonna"],
  ["We Found Love","Rihanna"],
  ["Paparazzi","Lady Gaga"],
  ["Can't Feel My Face","The Weeknd"],
  ["Thank U, Next","Ariana Grande"],
  ["Womanizer","Britney Spears"],
  ["Ocean Eyes","Billie Eilish"],
  ["California Gurls","Katy Perry"],
  ["When I Was Your Man","Bruno Mars"],
  ["Nice for What","Drake"],
  ["Photograph","Ed Sheeran"],
  ["Easy on Me","Adele"],
  ["Always Be My Baby","Mariah Carey"],
  ["Man in the Mirror","Michael Jackson"],
  ["Greatest Love of All","Whitney Houston"],
  ["Clocks","Coldplay"],
  ["The Winner Takes It All","ABBA"],
  ["We Will Rock You","Queen"],
  ["Style","Taylor Swift"],
  ["Texas Hold 'Em","Beyoncé"],
  ["Material Girl","Madonna"],
  ["Rude Boy","Rihanna"],
  ["Applause","Lady Gaga"],
  ["In Your Eyes","The Weeknd"],
  ["We Can't Be Friends (Wait for Your Love)","Ariana Grande"],
  ["Piece of Me","Britney Spears"],
  ["Everything I Wanted","Billie Eilish"],
  ["Wide Awake","Katy Perry"],
  ["24K Magic","Bruno Mars"],
  ["In My Feelings","Drake"],
  ["Bad Habits","Ed Sheeran"],
  ["Set Fire to the Rain","Adele"],
  ["Emotions","Mariah Carey"],
  ["Thriller","Michael Jackson"],
  ["I'm Your Baby Tonight","Whitney Houston"],
  ["The Scientist","Coldplay"],
  ["Gimme! Gimme! Gimme! (A Man After Midnight)","ABBA"],
  ["Another One Bites the Dust","Queen"]
];
const albumEntries = [
  ["1989","Taylor Swift"],
  ["Lemonade","Beyoncé"],
  ["Like a Prayer","Madonna"],
  ["Anti","Rihanna"],
  ["The Fame","Lady Gaga"],
  ["After Hours","The Weeknd"],
  ["Thank U, Next","Ariana Grande"],
  ["Blackout","Britney Spears"],
  ["When We All Fall Asleep, Where Do We Go?","Billie Eilish"],
  ["Teenage Dream","Katy Perry"],
  ["Doo-Wops & Hooligans","Bruno Mars"],
  ["Take Care","Drake"],
  ["+","Ed Sheeran"],
  ["19","Adele"],
  ["Daydream","Mariah Carey"],
  ["Thriller","Michael Jackson"],
  ["Whitney Houston","Whitney Houston"],
  ["Parachutes","Coldplay"],
  ["Arrival","ABBA"],
  ["A Night at the Opera","Queen"],
  ["Purple Rain","Prince"],
  ["Control","Janet Jackson"],
  ["Fever","Kylie Minogue"],
  ["Christina Aguilera","Christina Aguilera"],
  ["Laundry Service","Shakira"],
  ["Missundaztood","P!nk"],
  ["Bangerz","Miley Cyrus"],
  ["Stars Dance","Selena Gomez"],
  ["Dua Lipa","Dua Lipa"],
  ["Born to Die","Lana Del Rey"],
  ["Songs in A Minor","Alicia Keys"],
  ["My Way","Usher"],
  ["Good Kid, M.A.A.D City","Kendrick Lamar"],
  ["The Slim Shady LP","Eminem"],
  ["Rumours","Fleetwood Mac"],
  ["Abbey Road","The Beatles"],
  ["Hunky Dory","David Bowie"],
  ["Goodbye Yellow Brick Road","Elton John"],
  ["Talking Book","Stevie Wonder"],
  ["Let It Bleed","The Rolling Stones"],
  ["The Joshua Tree","U2"],
  ["OK Computer","Radiohead"],
  ["Born to Run","Bruce Springsteen"],
  ["Red","Taylor Swift"],
  ["Renaissance","Beyoncé"],
  ["Ray of Light","Madonna"],
  ["Loud","Rihanna"],
  ["Born This Way","Lady Gaga"],
  ["Starboy","The Weeknd"],
  ["Sweetener","Ariana Grande"],
  ["Circus","Britney Spears"],
  ["Happier Than Ever","Billie Eilish"],
  ["Prism","Katy Perry"],
  ["Unorthodox Jukebox","Bruno Mars"],
  ["Nothing Was the Same","Drake"],
  ["×","Ed Sheeran"],
  ["21","Adele"],
  ["Butterfly","Mariah Carey"],
  ["Bad","Michael Jackson"],
  ["Whitney","Whitney Houston"],
  ["A Rush of Blood to the Head","Coldplay"],
  ["Voulez-Vous","ABBA"],
  ["News of the World","Queen"],
  ["1999","Prince"],
  ["Janet Jackson's Rhythm Nation 1814","Janet Jackson"],
  ["Light Years","Kylie Minogue"],
  ["Stripped","Christina Aguilera"],
  ["Pies Descalzos","Shakira"],
  ["I'm Not Dead","P!nk"],
  ["Plastic Hearts","Miley Cyrus"],
  ["Revival","Selena Gomez"],
  ["Future Nostalgia","Dua Lipa"],
  ["Ultraviolence","Lana Del Rey"],
  ["The Diary of Alicia Keys","Alicia Keys"],
  ["8701","Usher"],
  ["To Pimp a Butterfly","Kendrick Lamar"],
  ["The Marshall Mathers LP","Eminem"],
  ["Tusk","Fleetwood Mac"],
  ["Revolver","The Beatles"],
  ["The Rise and Fall of Ziggy Stardust and the Spiders from Mars","David Bowie"],
  ["Honky Château","Elton John"],
  ["Innervisions","Stevie Wonder"],
  ["Sticky Fingers","The Rolling Stones"],
  ["Achtung Baby","U2"],
  ["Kid A","Radiohead"],
  ["Born in the U.S.A.","Bruce Springsteen"],
  ["Fearless","Taylor Swift"],
  ["Cowboy Carter","Beyoncé"],
  ["Music","Madonna"],
  ["Good Girl Gone Bad","Rihanna"],
  ["Artpop","Lady Gaga"],
  ["Dawn FM","The Weeknd"],
  ["Dangerous Woman","Ariana Grande"],
  ["Oops!... I Did It Again","Britney Spears"],
  ["Hit Me Hard and Soft","Billie Eilish"],
  ["One of the Boys","Katy Perry"],
  ["24K Magic","Bruno Mars"],
  ["Views","Drake"],
  ["÷","Ed Sheeran"],
  ["25","Adele"],
  ["Music Box","Mariah Carey"],
  ["Dangerous","Michael Jackson"],
  ["I'm Your Baby Tonight","Whitney Houston"],
  ["X&Y","Coldplay"],
  ["Super Trouper","ABBA"],
  ["The Game","Queen"],
  ["Sign o' the Times","Prince"],
  ["Janet.","Janet Jackson"],
  ["Body Language","Kylie Minogue"],
  ["Back to Basics","Christina Aguilera"],
  ["Dónde Están los Ladrones?","Shakira"],
  ["Funhouse","P!nk"],
  ["Endless Summer Vacation","Miley Cyrus"],
  ["Rare","Selena Gomez"],
  ["Radical Optimism","Dua Lipa"],
  ["Honeymoon","Lana Del Rey"],
  ["As I Am","Alicia Keys"],
  ["Confessions","Usher"],
  ["Damn.","Kendrick Lamar"],
  ["The Eminem Show","Eminem"],
  ["Mirage","Fleetwood Mac"],
  ["Rubber Soul","The Beatles"],
  ["Low","David Bowie"],
  ["Madman Across the Water","Elton John"],
  ["Songs in the Key of Life","Stevie Wonder"],
  ["Exile on Main St.","The Rolling Stones"],
  ["War","U2"],
  ["The Bends","Radiohead"],
  ["The River","Bruce Springsteen"],
  ["Reputation","Taylor Swift"],
  ["Dangerously in Love","Beyoncé"],
  ["Confessions on a Dance Floor","Madonna"],
  ["Talk That Talk","Rihanna"],
  ["Joanne","Lady Gaga"],
  ["Beauty Behind the Madness","The Weeknd"],
  ["Positions","Ariana Grande"],
  ["In the Zone","Britney Spears"],
  ["Witness","Katy Perry"],
  ["Scorpion","Drake"],
  ["=","Ed Sheeran"],
  ["30","Adele"],
  ["The Emancipation of Mimi","Mariah Carey"],
  ["Off the Wall","Michael Jackson"],
  ["My Love Is Your Love","Whitney Houston"],
  ["Viva la Vida or Death and All His Friends","Coldplay"],
  ["The Album","ABBA"],
  ["Jazz","Queen"],
  ["Parade","Prince"],
  ["The Velvet Rope","Janet Jackson"],
  ["Aphrodite","Kylie Minogue"],
  ["Bionic","Christina Aguilera"],
  ["She Wolf","Shakira"],
  ["The Truth About Love","P!nk"],
  ["Can't Be Tamed","Miley Cyrus"],
  ["Norman Fucking Rockwell!","Lana Del Rey"],
  ["The Element of Freedom","Alicia Keys"],
  ["Here I Stand","Usher"],
  ["Mr. Morale & the Big Steppers","Kendrick Lamar"],
  ["Encore","Eminem"],
  ["Tango in the Night","Fleetwood Mac"],
  ["Sgt. Pepper's Lonely Hearts Club Band","The Beatles"],
  ["Heroes","David Bowie"],
  ["Captain Fantastic and the Brown Dirt Cowboy","Elton John"],
  ["Fulfillingness' First Finale","Stevie Wonder"],
  ["Beggars Banquet","The Rolling Stones"],
  ["The Unforgettable Fire","U2"],
  ["In Rainbows","Radiohead"],
  ["Nebraska","Bruce Springsteen"],
  ["Folklore","Taylor Swift"],
  ["B'Day","Beyoncé"],
  ["True Blue","Madonna"],
  ["Unapologetic","Rihanna"],
  ["Chromatica","Lady Gaga"],
  ["Kiss Land","The Weeknd"],
  ["Eternal Sunshine","Ariana Grande"],
  ["Femme Fatale","Britney Spears"],
  ["Smile","Katy Perry"],
  ["Certified Lover Boy","Drake"],
  ["−","Ed Sheeran"],
  ["Rainbow","Mariah Carey"],
  ["Invincible","Michael Jackson"],
  ["I Look to You","Whitney Houston"],
  ["Mylo Xyloto","Coldplay"],
  ["The Visitors","ABBA"],
  ["A Day at the Races","Queen"],
  ["Controversy","Prince"],
  ["All for You","Janet Jackson"],
  ["Disco","Kylie Minogue"],
  ["Lotus","Christina Aguilera"],
  ["El Dorado","Shakira"],
  ["Beautiful Trauma","P!nk"],
  ["Younger Now","Miley Cyrus"],
  ["Chemtrails over the Country Club","Lana Del Rey"],
  ["Girl on Fire","Alicia Keys"],
  ["Raymond v. Raymond","Usher"],
  ["GNX","Kendrick Lamar"],
  ["Recovery","Eminem"],
  ["Fleetwood Mac","Fleetwood Mac"],
  ["Let It Be","The Beatles"],
  ["Let's Dance","David Bowie"]
];
// These profiles exist only for the temporary chart fixtures.
export function sampleArtistRoute(name) {
  return 'artist/'+encodeURIComponent(name);
}
export function sampleArtistNames() {
  return [...new Set([...songEntries,...albumEntries].map(entry=>entry[1]))];
}
export function sampleSongRoute(title,artist) {
  return 'song/'+encodeURIComponent(artist)+'/'+encodeURIComponent(title);
}
export function sampleSongs() {
  return songEntries.slice(0,100).map(([title,artist])=>({title,artist}));
}
export function sampleAlbumRoute(title,artist) {
  return 'album/'+encodeURIComponent(artist)+'/'+encodeURIComponent(title);
}
export function sampleAlbums() {
  return albumEntries.slice(0,100).map(([title,artist])=>({title,artist}));
}
export function sampleChart(kind) {
  if (kind !== 'top-songs' && kind !== 'top-albums') return [];
  const album = kind === 'top-albums', count = 100;
  const entries = album ? albumEntries : songEntries;
  // A deterministic permutation gives each continuing entry a unique previous rank.
  const previous = Array.from({length:count},(_,i)=>i+1);
  for(let i=0;i<count-1;i+=7) [previous[i],previous[i+1]]=[previous[i+1],previous[i]];
  const rows = Array.from({length:count},(_,i)=>{
    const rank=i+1, isNew=i%17===5, isReturn=i%31===20&&!isNew;
    const prior=isNew?'NEW':isReturn?'RE':previous[i];
    let weeks=isNew?1:2+(i*7+rank%3)%39;
    const peak=isNew?rank:Math.max(1,Math.min(rank,typeof prior==='number'?prior:rank)-i%7);
    // A two-week run cannot have a peak better than its only two positions.
    if(!album&&weeks===2&&typeof prior==='number'&&peak<Math.min(rank,prior))weeks=3;
    const [title,artist]=entries[i];
    return {rank,prior,title,artist,peak,weeks,points:Math.round((album?2400:950)/Math.pow(1+i/9,.72))};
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
export function fitSampleChartTitles(container) {
  if(!container.querySelectorAll||typeof window.getComputedStyle!=='function')return;
  const titles=Array.from(container.querySelectorAll('.sample-title'));
  // Reset first so a wider window can restore each title's original size.
  for(const title of titles)title.style.removeProperty('font-size');
  for(const title of titles){
    const available=title.getBoundingClientRect().width;
    if(available<=0)continue;
    const base=Number.parseFloat(window.getComputedStyle(title).fontSize);
    if(!Number.isFinite(base)||base<=0)continue;
    // Range geometry measures the text, including fractional pixel widths,
    // rather than relying on rounded scrollWidth/clientWidth values.
    const range=document.createRange();range.selectNodeContents(title);
    const size=fittingTitleSize(base,px=>{
      title.style.fontSize=px+'px';
      return range.getBoundingClientRect().width<=available;
    });
    if(size===base)title.style.removeProperty('font-size');
    else title.style.fontSize=size+'px';
  }
}
export function renderSampleChart(container,kind) {
  const album=kind==='top-albums';
  const rows=sampleChart(kind);
  const table=document.createElement('table');
  table.className='sample-chart-table';
  table.setAttribute('aria-label',album?'Top Albums sample chart':'Top Songs sample chart');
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
    const name=document.createElement('a');name.className='sample-title';name.textContent=entry.title;
    name.setAttribute('href','#'+(album?sampleAlbumRoute(entry.title,entry.artist):sampleSongRoute(entry.title,entry.artist)));
    const artist=document.createElement('a');artist.className='sample-artist';artist.textContent=entry.artist;
    artist.setAttribute('href','#'+sampleArtistRoute(entry.artist));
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

// Directory views share the existing temporary profile catalog.
const catalogOrder = new Intl.Collator('en-US',{numeric:true,sensitivity:'base'});
export function sampleDirectory(kind) {
  if(kind==='artists') return sampleArtistNames().sort(catalogOrder.compare).map(name=>({title:name,route:sampleArtistRoute(name)}));
  if(kind==='albums'||kind==='songs') {
    const albums=kind==='albums';
    return (albums?sampleAlbums():sampleSongs()).sort((a,b)=>catalogOrder.compare(a.title,b.title)||catalogOrder.compare(a.artist,b.artist)).map(({title,artist})=>({title,artist,route:albums?sampleAlbumRoute(title,artist):sampleSongRoute(title,artist)}));
  }
  return [];
}
function directoryArtwork(isArtist) {
  if(!isArtist){
    const cover=sampleArtwork();cover.className='catalog-cover';return cover;
  }
  const cover=document.createElement('span');cover.className='catalog-cover';cover.setAttribute('aria-hidden','true');
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.45','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
  const circle=document.createElementNS(ns,'circle');
  for(const [k,v] of Object.entries({cx:'12',cy:'8',r:'3.5'}))circle.setAttribute(k,v);
  const path=document.createElementNS(ns,'path');path.setAttribute('d','M4.5 21v-2a7.5 7.5 0 0 1 15 0v2');
  svg.append(circle,path);cover.append(svg);return cover;
}
export function renderSampleDirectory(container,kind,artistName=null) {
  const entries=sampleDirectory(kind).filter(entry=>artistName===null||entry.artist===artistName);
  const tiles=entries.map(entry=>{
    const tile=document.createElement('div');tile.className='catalog-tile';
    const link=document.createElement('a');link.className='catalog-link';link.setAttribute('href','#'+entry.route);
    const title=document.createElement('span');title.className='catalog-title';title.textContent=entry.title;
    link.append(directoryArtwork(kind==='artists'),title);tile.append(link);
    if(entry.artist&&artistName===null){
      const artist=document.createElement('a');artist.className='catalog-artist';artist.setAttribute('href','#'+sampleArtistRoute(entry.artist));artist.textContent=entry.artist;tile.append(artist);
    }
    return tile;
  });
  container.replaceChildren(...tiles);
  return tiles.length;
}
