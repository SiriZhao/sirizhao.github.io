import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync, statSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {projects,toolkit} from '../src/profile.mjs';
import {fieldRoute} from '../src/field.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const doc=resolve(root,'docs');
const read=p=>readFileSync(resolve(doc,p),'utf8');
const counts={};
function check(name,condition,context=''){
  assert.equal(Boolean(condition),true,name+' '+context);
  counts[name]=(counts[name]||0)+1;
}
const outputs=['index.html','zh/index.html','assets/art/loop.svg','assets/avatar.svg','assets/favicon.svg','robots.txt','sitemap.xml','404.html'];
const before=outputs.map(read);
execFileSync(process.execPath,['scripts/build.mjs'],{cwd:root});
outputs.forEach((name,i)=>check('rebuild',before[i]===read(name),name));
const urls=new Set();
for(const [i,name] of ['index.html','zh/index.html'].entries()){
  const html=read(name);
  const l=(a,b)=>i?b:a;
  const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
  check('unique ids',new Set(ids).size===ids.length,name);
  check('language',html.includes('lang="'+l('en','zh-CN')+'"'),name);
  check('keywords',html.includes(l('Robotics <i>/</i> AI Agents <i>/</i> Software','机器人 <i>/</i> AI 智能体 <i>/</i> 软件开发')),name);
  check('identity',html.includes('Siri Zhao')&&html.includes(l('Nanjing Agricultural University','南京农业大学'))&&
    html.includes(l('major in agronomy','主修农学'))&&html.includes(l('minor in computer science and technology','辅修计算机科学与技术')),name);
  for(const role of [l('responsible for the NVIDIA Jetson host and robot simulation','负责 NVIDIA Jetson 主机和机器人仿真'),
    l('My teammates focus on YOLO vision, mechanical design and fabrication','队友主要负责 YOLO 视觉、机械设计与制造'),
    l('I’ll be joining them on RoboMaster','接下来我也会参与 RoboMaster')])check('robotics roles',html.includes(role),name);
  const robotText=[html.match(/<article [^>]*data-id="pestmotion">([\s\S]*?)<\/article>/)?.[1],
    html.match(/<span class="robot-purpose">([^<]+)<\/span>/)?.[1]];
  const robotTerms=l(['RoboMaster infantry','soybean','patrol','laser'],['RoboMaster 步兵战车','大豆','自动巡检','激光杀虫']);
  for(const text of robotText)check('robot platform and tasks',text&&robotTerms.every(term=>text.includes(term)),name);
  const notes='https://github.com/SiriZhao/SiriZhao/blob/main/'+l('README.md','README.zh-CN.md')+'#01--pestmotion';
  check('localized research notes',html.includes('href="'+notes+'"'),name);
  const suffix=l('','-zh');
  check('localized media',html.includes('assets/pestmotion'+suffix+'.mp4')&&
    html.includes('assets/pestmotion-poster'+suffix+'.png')&&html.includes('assets/share'+suffix+'.png'),name);
  const order=Array.from(html.matchAll(/<article class="project-card" data-id="([^"]+)"/g),m=>m[1]);
  check('project order',order.join(',')==='pestmotion,cleantext,alpha,codetrail,recallforge',name);
  for(const id of ['research','identity','route','jump'])check('research permalink',ids.includes(id),id);
  for(const view of ['sim','identity','field','clip'])check('research views',html.includes('data-view="'+view+'"')&&html.includes('data-display="'+view+'"'),view);
  for(const m of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)){
    const u=m[1];
    if(u.startsWith('#')){check('anchors',ids.includes(u.substring(1)),u);continue;}
    if(u.startsWith('https:')){
      const parsed=new URL(u);
      check('origin',['github.com','sirizhao.github.io'].includes(parsed.hostname),u);
      urls.add(u);continue;
    }
    const p=resolve(doc,dirname(name),u);
    check('local resources',existsSync(p)&&statSync(p).isFile(),u);
  }
  for(const p of projects(l)){
    check('project',html.includes('id="project-'+p.id+'"')&&html.includes('github.com/SiriZhao/'+p.repo+'"')&&html.includes(p.version),p.id);
  }
  const table=html.match(/<table id="toolkit-table"[\s\S]*?<\/table>/)?.[0]||'';
  const rows=Array.from(table.matchAll(/<tr class="area"[\s\S]*?<\/tr>/g),m=>m[0]);
  const areas=toolkit(l);
  check('table dimensions',areas.length===11&&rows.length===areas.length&&
    (table.match(/scope="col"/g)||[]).length===3,name);
  areas.forEach(([,title,tools,example],index)=>{
    const row=rows[index];
    check('area',row.includes('scope="row"')&&row.includes(title),title);
    check('project example',row.includes('<summary>')&&row.includes(example)&&row.includes('<a '),title);
    tools.split('|').forEach(t=>check('tool',row.includes('>'+t+'</span>'),t));
  });
  check('resume entries',(html.match(/data-resume href=/g)||[]).length===2&&html.includes('id="resume"'),name);
  check('appearance',html.includes('prefers-color-scheme: dark') && ['system','dark','light'].every(m=>html.includes('data-mode="'+m+'"')),name);
  const contribution=html.match(/<section id="open-source"[\s\S]*?<\/section>/)?.[0]||'';
  check('contribution before calendar',contribution.length>0&&
    html.indexOf('id="about"')<html.indexOf(contribution)&&html.indexOf(contribution)<html.indexOf('class="activity"'),name);
  check('localized contribution',contribution.includes(l('Open source contributions','开源贡献'))&&
    contribution.includes(l('PR submitted','已提交 PR')),name);
  for(const slug of ['pull/11056','issues/7484','pull/11056#discussion_r5071081174']){
    check('public contribution links',contribution.includes('href="https://github.com/farion1231/cc-switch/'+slug+'"'),slug);
  }
  check('no third-party runtime',!/<(?:img|script|video|iframe)[^>]+src="https?:/i.test(html));
  const json=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1]);
  check('structured data',json.name==='Siri Zhao'&&json.sameAs[0]==='https://github.com/SiriZhao');
}
const activity=JSON.parse(read('../src/activity.json'));
check('daily counts',activity.counts.length===activity.levels.length &&
      activity.counts.reduce((a,b)=>a+b,0)===activity.total && (Date.parse(activity.end)-Date.parse(activity.start))/86400000===activity.counts.length-1);
const study=JSON.parse(read('../src/study.json'));
check('paired historical data',study.higherCagr.length===60 &&
  study.higherCagr.split('1').length===43 && study.lowerTurnover==='1'.repeat(60) &&
  [...study.pricedExits].filter(n=>n==='1').length===48 &&
  [...study.higherCagr].filter((n,i)=>n==='1'&&study.pricedExits[i]==='1').length===34);
for(const [rows,steps] of [[[],14],[[5],18],[[3,5,7],22]]){
  const {route,width,height,start,goal,plants,barriers}=fieldRoute(rows);
  check('route length',route[0]===start&&route.at(-1)===goal&&route.length===steps+1);
  const occupied=new Set([...plants,...barriers]);
  check('route clear',barriers.length===rows.length&&route.every(id=>id>=0&&id<width*height&&!occupied.has(id)));
  check('route steps',route.slice(1).every((id,i)=>
    Math.abs(id%width-route[i]%width)+Math.abs(Math.floor(id/width)-Math.floor(route[i]/width))===1));
}
for(const [suffix,expected] of [['','26ffd98726ce069a6f62465ecf89ef81abfd61ec'],['-zh','57737b9b90a5924af36aa9caa13abae4a667f194']]){
  const replay=readFileSync(resolve(doc,'assets/pestmotion'+suffix+'.mp4'));
  const blob=createHash('sha1').update('blob '+replay.length+'\0').update(replay).digest('hex');
  check('Studio jump replay',blob===expected,suffix);
  const share=readFileSync(resolve(doc,'assets/share'+suffix+'.png'));
  check('social preview',share.readUInt32BE(16)===1200&&share.readUInt32BE(20)===630,suffix);
}
const cv=readFileSync(resolve(doc,'assets/xinrui-zhao-resume.pdf'));
const sheet=readFileSync(resolve(doc,'assets/xinrui-zhao-resume.png'));
check('resume PDF',cv.subarray(0,5).toString()==='%PDF-');
check('resume preview',sheet.readUInt32BE(16)===1440&&sheet.readUInt32BE(20)===2036);
const geo=createRequire(import.meta.url)('../docs/assets/geometry.js');
for(let kind=0;kind<3;kind++){
  const a=geo.frame(kind,0),b=geo.frame(kind,geo.TAU);
  check('closed path',Math.hypot(...a.point.map((n,i)=>n-b.point[i]))<1e-8);
  for(let j=0;j<288;j++){
    const f=geo.frame(kind,j*geo.TAU/288);
    const dot=f.axis.reduce((total,n,i)=>total+n*f.other[i],0);
    check('orthonormal frames',f.radius>0&&Math.abs(dot)<1e-7&&Math.abs(Math.hypot(...f.axis)-1)<1e-7&&Math.abs(Math.hypot(...f.other)-1)<1e-7);
  }
}
for(const file of readdirSync(doc,{recursive:true})){
  if(/\.(js|html|css|svg|xml|txt)$/.test(file)){
    check('public text',!/(?:gh[pousr]_|sk-)[a-zA-Z0-9_-]{20}|PRIVATE KEY|[A-Z]:[\\/]Users[\\/]|localhost:|127\.0\.0\.1|TODO|FIXME/.test(read(file)),file);
  }
  if(file.endsWith('.js')) execFileSync(process.execPath,['--check',resolve(doc,file)]);
}
console.log(JSON.stringify({checks:counts,urls:urls.size}));
