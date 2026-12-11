import test from 'node:test';
import assert from 'node:assert/strict';
import { createCalendar, advanceCalendar, dateForDay, validCalendar } from '../js/calendar.mjs';
import { createWorld, validWorld, advanceWorld, normalizeWorldName } from '../js/worlds.mjs';
import { pointsHistory } from '../js/weekly-points.mjs';

test('first chart and daily tracking', () => {
  const c = createCalendar();
  advanceCalendar(c, 6); assert.equal(c.latestChartDay, null);
  advanceCalendar(c, 1); assert.equal(c.latestChartDay, 7);
  assert.equal(dateForDay(7).toISOString().slice(0,10), '1901-01-07');
  advanceCalendar(c, 7); assert.equal(c.latestChartDay, 14);
});
test('1000 years of daily versus seven-day progression', () => {
  const a = createCalendar(), b = createCalendar(); let count = 0;
  advanceCalendar(a, 365243, () => {}, (_, date) => { assert.equal(date.getUTCDay(), 1); count++; });
  for (let i = 0; i < 52177; i++) advanceCalendar(b, 7);
  advanceCalendar(b, 4); assert.deepEqual(a,b); assert.equal(count,52177);
});
test('calendar failure preserves completed day', () => {
  const c = createCalendar(); advanceCalendar(c,6);
  assert.throws(() => advanceCalendar(c,1,()=>{},()=>{throw Error('test')}));
  assert.equal(c.completedDays,6); assert.equal(c.latestChartDay,null); assert.ok(validCalendar(c));
});
test('world identity, validation, isolation and serialization', () => {
  const a=createWorld(' Alpha '), b=createWorld('Beta');
  assert.notEqual(a.id,b.id); assert.equal(a.name,'Alpha'); advanceWorld(a,7);
  assert.equal(b.calendar.completedDays,0); assert.ok(validWorld(JSON.parse(JSON.stringify(a))));
  assert.throws(()=>normalizeWorldName(' ')); assert.throws(()=>normalizeWorldName('x'.repeat(81)));
});

test('release foundation respects all roster, song-pool, date and exhaustion invariants',()=>{
  const world=createWorld('Release test'),initial=JSON.parse(JSON.stringify(world));
  assert.equal(world.schemaVersion,2);assert.equal(world.simulation.artists.length,10);assert.equal(world.simulation.songs.length,0);
  assert.deepEqual(world.simulation.artists.map(a=>a.name),['Madonna','Taylor Swift','Michael Jackson','The Weeknd','Rihanna','Bruno Mars','ABBA','Spice Girls','One Direction','Daft Punk']);
  for(const a of world.simulation.artists)assert.deepEqual(Object.keys(a),['id','name','genderComposition','memberCount','type']);
  advanceWorld(world,1);assert.equal(world.simulation.songs.length,10);
  for(let day=2;day<=7;day++)advanceWorld(world,1);
  assert.equal(world.simulation.songs.length,10);
  // Compare equal elapsed time with different button-sized increments, plus reload.
  const week=JSON.parse(JSON.stringify(initial)),daily=JSON.parse(JSON.stringify(initial));
  advanceWorld(week,1);advanceWorld(daily,1);
  for(let i=0;i<20;i++)advanceWorld(week,7);
  for(let i=0;i<140;i++)advanceWorld(daily,1);
  assert.deepEqual(week,daily);
  const exhausted=JSON.parse(JSON.stringify(initial));advanceWorld(exhausted,666);
  assert.equal(exhausted.simulation.songs.length,200);
  assert.equal(new Set(exhausted.simulation.songs.map(s=>s.id)).size,200);
  for(const artist of exhausted.simulation.artists){
    const songs=exhausted.simulation.songs.filter(s=>s.primaryArtistId===artist.id);
    assert.equal(songs.length,20);assert.equal(new Set(songs.map(s=>s.title)).size,20);assert.equal(songs[0].releaseDate,'1901-01-01');
    for(let i=0;i<songs.length;i++){
      const s=songs[i];assert.deepEqual(Object.keys(s),['id','title','primaryArtistId','releaseDate']);
      assert.equal(new Date(s.releaseDate+'T00:00:00Z').getUTCDay(),2);
      if(i){const gap=(Date.parse(s.releaseDate)-Date.parse(songs[i-1].releaseDate))/86400000;assert.ok([7,14,21,28,35].includes(gap));}
    }
    assert.equal(exhausted.simulation.nextReleaseDays[artist.id],null);
  }
  const snapshot=JSON.stringify(exhausted.simulation);advanceWorld(exhausted,365);assert.equal(JSON.stringify(exhausted.simulation),snapshot);
  assert.ok(validWorld(exhausted));
  const corrupt=JSON.parse(JSON.stringify(exhausted));corrupt.simulation.songs[1].id=corrupt.simulation.songs[0].id;assert.equal(validWorld(corrupt),false);
});
test('many seeded test worlds complete without invalid intervals or duplicate releases',()=>{
  for(let i=0;i<30;i++){
    const w=createWorld('World '+i);advanceWorld(w,666);assert.equal(w.simulation.songs.length,200);
    assert.ok(validWorld(w));assert.equal(new Set(w.simulation.songs.map(s=>s.primaryArtistId+'|'+s.title)).size,200);
    for(const artist of w.simulation.artists){
      const songs=w.simulation.songs.filter(s=>s.primaryArtistId===artist.id);
      for(let j=1;j<songs.length;j++)assert.ok([7,14,21,28,35].includes((Date.parse(songs[j].releaseDate)-Date.parse(songs[j-1].releaseDate))/86400000));
    }
  }
});

test('weekly points are deterministic, bounded, and tracked for all released songs including off-chart weeks',()=>{
  const world=createWorld('Points test');advanceWorld(world,1);
  assert.deepEqual(pointsHistory(world).chart(7),[]);
  advanceWorld(world,6);const first=JSON.stringify(pointsHistory(world).chart(7));
  const daily=JSON.parse(JSON.stringify(world)),weekly=JSON.parse(JSON.stringify(world));
  for(let i=0;i<140;i++)advanceWorld(daily,1);
  for(let i=0;i<20;i++)advanceWorld(weekly,7);
  assert.deepEqual(daily,weekly);
  assert.deepEqual(pointsHistory(daily).chart(147),pointsHistory(weekly).chart(147));
  advanceWorld(world,700);
  const h=pointsHistory(world),final=world.calendar.latestChartDay;
  assert.equal(JSON.stringify(h.chart(7)),first);
  assert.equal(h.chart(7).length,10);
  let offChart=0,zero=0;
  for(const song of world.simulation.songs){
    const rows=h.song(song.id);
    assert.ok(rows.length>0);assert.ok(rows[0].points>=50&&rows[0].points<=150);
    assert.equal(rows.at(-1).day,final);
    for(let i=0;i<rows.length;i++){
      const r=rows[i];assert.ok(Number.isInteger(r.points)&&r.points>=0);
      if(i){assert.equal(r.day-rows[i-1].day,7);const delta=r.points-rows[i-1].points;assert.ok(delta>=-25&&delta<=20);}
      if(r.rank===null)offChart++;if(r.points===0){zero++;assert.equal(r.rank,null);}
    }
  }
  assert.ok(offChart>0&&zero>0);
  for(let d=7;d<=final;d+=7){
    const rows=h.chart(d);assert.ok(rows.length<=100);
    rows.forEach((r,i)=>{assert.equal(r.rank,i+1);assert.ok(r.points>0);if(i)assert.ok(r.points<=rows[i-1].points);});
  }
  const reopened=JSON.parse(JSON.stringify(world));
  assert.deepEqual(pointsHistory(reopened).chart(final),h.chart(final));
  assert.deepEqual(pointsHistory(reopened).song(world.simulation.songs[0].id),h.song(world.simulation.songs[0].id));
  // Different scoring calculation order does not alter the releases or scores.
  const before=JSON.stringify(world);h.chart(14);h.song(world.simulation.songs[2].id);assert.equal(JSON.stringify(world),before);
});
