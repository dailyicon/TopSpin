import { dateForDay } from './calendar.mjs?v=0.9.41';

// Temporary scoring model v1. Keep these rules frozen for existing model-1 worlds.
// Scores are reproducible from the saved world ID, song identities and dates.
// The cache is disposable; historical weeks never depend on when they are viewed.
export const POINTS_MODEL_VERSION=1;
const pointsCache=new WeakMap();
function pointsSeed(id){
  let h=2166136261;
  for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  return h;
}
function pointsDraw(stream,n){
  const limit=4294967296-4294967296%n;
  let x;
  do {
    stream.seed=(stream.seed+0x6D2B79F5)>>>0;
    let z=stream.seed;z=Math.imul(z^(z>>>15),z|1);
    z^=z+Math.imul(z^(z>>>7),z|61);x=(z^(z>>>14))>>>0;
  }while(x>=limit);
  return x%n;
}
const pointsStart=Date.UTC(1901,0,1);
function debutWeek(song){return Math.floor((Date.parse(song.releaseDate+'T00:00:00Z')-pointsStart)/604800000)+1;}
export function createPointsHistory(world){
  const songs=world.simulation.songs,artists=new Map(world.simulation.artists.map(a=>[a.id,a.name]));
  const streams=songs.map(s=>({song:s,start:debutWeek(s),seed:pointsSeed('points-v1|'+world.id+'|'+s.id),points:0,peak:null,weeks:0,prior:null}));
  const weeks=[],histories=new Map(songs.map(s=>[s.id,[]]));
  function through(week){
    for(let w=weeks.length+1;w<=week;w++){
      const eligible=streams.filter(s=>s.start<=w);
      for(const s of eligible)s.points=s.start===w?50+pointsDraw(s,101):Math.max(0,s.points+pointsDraw(s,46)-25);
      const ranked=eligible.filter(s=>s.points>0).sort((a,b)=>b.points-a.points||a.song.id.localeCompare(b.song.id)).slice(0,100);
      const ranks=new Map(ranked.map((s,i)=>[s.song.id,i+1]));
      const rows=ranked.map((s,i)=>{
        const rank=i+1,previous=s.prior,move=previous===null?(s.weeks?'RE':'NEW'):previous===rank?'—':previous>rank?'↑'+(previous-rank):'↓'+(rank-previous);
        s.peak=s.peak===null?rank:Math.min(s.peak,rank);s.weeks++;
        return {songId:s.song.id,title:s.song.title,artistId:s.song.primaryArtistId,artist:artists.get(s.song.primaryArtistId),rank,move,peak:s.peak,weeks:s.weeks,points:s.points};
      });
      for(const s of eligible){
        s.prior=ranks.get(s.song.id)??null;
        histories.get(s.song.id).push({day:w*7,points:s.points,rank:s.prior});
      }
      weeks.push(rows);
    }
  }
  function available(day){return Number.isSafeInteger(day)&&day>=7&&day%7===0&&day<=world.calendar.completedDays;}
  return {
    chart(day){if(!available(day))return [];const w=day/7;through(w);return weeks[w-1];},
    song(id,day=world.calendar.latestChartDay){if(!available(day)||!histories.has(id))return [];through(day/7);return histories.get(id).filter(row=>row.day<=day);}
  };
}
export function pointsHistory(world){
  // Rebuild on a changed release snapshot; calculations for prior weeks remain identical.
  let entry=pointsCache.get(world);
  if(!entry||entry.songs!==world.simulation.songs){entry={songs:world.simulation.songs,history:createPointsHistory(world)};pointsCache.set(world,entry);}
  return entry.history;
}
