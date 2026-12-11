const DAY_MS = 86400000;
const START_MS = Date.UTC(1901, 0, 1);
// An undated pre-launch state is represented by zero completed days.
// Dates are derived in UTC, independently of the player's local time zone.
export const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
});
export const MAX_DAYS = Math.floor((8640000000000000 - START_MS) / DAY_MS) + 1;
export function dateForDay(day) {
  if (!Number.isSafeInteger(day) || day < 1 || day > MAX_DAYS) throw new RangeError('Invalid simulation day');
  return new Date(START_MS + (day - 1) * DAY_MS);
}
export function createCalendar() { return { completedDays: 0, latestChartDay: null }; }
const advancingCalendars = new WeakSet();
export function validCalendar(state) {
  return state !== null && typeof state === "object" &&
    Number.isSafeInteger(state.completedDays) && state.completedDays >= 0 && state.completedDays <= MAX_DAYS &&
    state.latestChartDay === (Math.floor(state.completedDays / 7) * 7 || null);
}
export function advanceCalendar(state, days, onDay = () => {}, onChart = () => {}) {
  if (!validCalendar(state) || !Number.isSafeInteger(days) || days < 1 || state.completedDays + days > MAX_DAYS) {
    throw new RangeError('Invalid calendar or time advancement');
  }
  if (typeof onDay !== 'function' || typeof onChart !== 'function') throw new TypeError('Invalid calendar hook');
  if (advancingCalendars.has(state)) throw new Error('Calendar is already advancing');
  advancingCalendars.add(state);
  try {
    for (let i = 0; i < days; i++) {
      const day = state.completedDays + 1;
      const date = dateForDay(day);
      // Hooks receive the day being processed. Commit calendar metadata only
      // after both succeed. Future music mutations need their own transaction.
      onDay(day, new Date(date.getTime()));
      if (day % 7 === 0) onChart(day, new Date(date.getTime()));
      state.completedDays = day;
      state.latestChartDay = Math.floor(day / 7) * 7 || null;
    }
  } finally {
    advancingCalendars.delete(state);
  }
}
