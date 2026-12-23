// Import only public day counts from GitHub's logged-out contribution grid.
// Usage: node scripts/import-activity.mjs path/to/contributions.html
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync(process.argv[2],'utf8');
const tips=new Map([...html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>\s*(No|[\d,]+) contributions? on /g)]
  .map(([,id,n])=>[id,n==='No'?0:Number(n.replaceAll(',',''))]));
const days=[...html.matchAll(/<td [^>]*data-date="([\d-]+)"[^>]*id="(contribution-day-component-[\d-]+)"[^>]*data-level="([0-4])"/g)]
  .map(([,day,id,level])=>[day,tips.get(id),Number(level)]).sort((a,b)=>a[0].localeCompare(b[0]));
assert(days.length>=365 && days.length<=371);
const start=days[0][0], end=days.at(-1)[0];
days.forEach(([date,count,level],index)=>{
  assert.equal(Date.parse(date)-Date.parse(start),86400000*index);
  assert(Number.isSafeInteger(count) && count>=0);
  assert.equal(!!count,!!level);
});
const total=days.reduce((sum,d)=>sum+d[1],0);
const label=html.match(/([\d,]+)\s+contributions\s+in the last year/);
assert.equal(total,Number(label[1].replaceAll(',','')));
const snapshot={source:'https://github.com/users/SiriZhao/contributions',start,end,total,
  counts:days.map(d=>d[1]),levels:days.map(d=>d[2]).join('')};
writeFileSync(new URL('../src/activity.json',import.meta.url),JSON.stringify(snapshot)+'\n');
console.log({start,end,total,days:days.length});
