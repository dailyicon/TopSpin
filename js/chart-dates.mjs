import { dateForDay, MAX_DAYS } from './calendar.mjs?v=0.9.43';

// Historical chart browsing is view state, never simulation or save state.
// null means follow the newest published chart week.
export const FIRST_CHART_DAY = 7;
const CHART_DAY_MS = 86400000;
const CHART_START_MS = dateForDay(1).getTime();
export function chartDateValue(day) {
  if (day === null) return '';
  const date = dateForDay(day);
  return String(date.getUTCFullYear()).padStart(4,'0')+'-'+String(date.getUTCMonth()+1).padStart(2,'0')+'-'+String(date.getUTCDate()).padStart(2,'0');
}
export function chartDayFromDate(value,latest) {
  if (!latest || typeof value !== 'string') return null;
  const match = /^(\d{4,6})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year=Number(match[1]),month=Number(match[2]),day=Number(match[3]);
  if(year<1901||month<1||month>12||day<1||day>31) return null;
  const time=Date.UTC(year,month-1,day);
  if(!Number.isFinite(time)) return null;
  const date=new Date(time);
  if(date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day) return null;
  const simDay=(time-CHART_START_MS)/CHART_DAY_MS+1;
  if(!Number.isSafeInteger(simDay)||simDay>MAX_DAYS) return null;
  return Math.max(FIRST_CHART_DAY,Math.min(latest,Math.floor(simDay/7)*7));
}
export function createChartBrowseState() {
  let worldId=null, historicalDay=null;
  function sync(world) {
    const id=world?.id??null, latest=world?.calendar.latestChartDay??null;
    if(id!==worldId){worldId=id;historicalDay=null;}
    if(!latest||historicalDay!==null&&historicalDay>=latest) historicalDay=null;
    return {latest,selected:historicalDay??latest};
  }
  return {
    sync,
    choose(world,day){
      const {latest}=sync(world);
      if(!latest||!Number.isSafeInteger(day)) return sync(world);
      const target=Math.max(FIRST_CHART_DAY,Math.min(latest,Math.floor(day/7)*7));
      historicalDay=target===latest?null:target;
      return sync(world);
    },
    latest(world){sync(world);historicalDay=null;return sync(world);}
  };
}
