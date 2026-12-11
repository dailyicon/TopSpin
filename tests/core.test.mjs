import test from 'node:test';
import assert from 'node:assert/strict';
import { createCalendar, advanceCalendar, dateForDay, validCalendar } from '../js/calendar.mjs';
import { createWorld, validWorld, advanceWorld, normalizeWorldName } from '../js/worlds.mjs';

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
