// Run against the local preview server, or the deployed site via SITE_URL.
// BROWSER=chromium|firefox|webkit and BROWSER_CHANNEL=chrome|msedge are optional.
const {start}=require('../scripts/server.cjs');
const pw=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=process.env.BROWSER||'chromium';
const channel=process.env.BROWSER_CHANNEL||undefined;
const report={engine,channel,tests:{},layouts:[],views:[],errors:[],accessibility:[]};
const output=process.env.QA_DIR;
const ok=(name,value,detail='')=>{
  if(!value)throw new Error(name+' '+detail);
  report.tests[name]=(report.tests[name]||0)+1;
};
const equal=(name,a,b)=>ok(name,a===b,JSON.stringify({actual:a,expected:b}));
function watch(page) {
  page.setDefaultTimeout(8000);
  page.on('pageerror',err=>report.errors.push(err.stack||err.message));
  page.on('console',m=>{
    if(m.type()==='error'&&!m.text().includes('404'))report.errors.push(m.text().slice(0,400));
  });
  page.on('response',res=>{if(res.status()>=400 && res.status()!==404)report.errors.push(res.status()+' '+res.url());});
}
async function shot(page,file) {
  if(output&&process.env.CAPTURE)
    await page.screenshot({path:path.join(output,file+'.png'),animations:'disabled'});
}
async function audit(page,where){
  if(!process.env.AXE)return;
  if(!(await page.evaluate(()=>!!window.axe)))await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const violations=await page.evaluate(async()=>{
    const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    return result.violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary])]);
  });
  report.accessibility.push({where,violations});
}
async function open(page,url){
  await page.goto(url,{waitUntil:'load'});
  await page.waitForSelector('.signal.ready',{state:'attached'});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(130);
}
async function jump(page,selector) {
  await page.locator(selector).evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  await page.waitForTimeout(80);
}
async function layouts(browser,url,lang){
  const p=await browser.newPage({viewport:{width:320,height:844},reducedMotion:'reduce'});
  watch(p);
  await open(p,url);
  const cases=process.env.FAST?[320,390,768,1024,1440]:[320,344,360,375,380,385,386,390,393,412,430,480,540,600,640,720,760,761,768,800,820,879,900,901,960,1024,1080,1081,1152,1280,1366,1440,1536,1920,2560];
  for(const width of cases){
    const height=width<760?844:width<1081?900:Math.round(width*9/16);
    await p.setViewportSize({width,height});
    await p.waitForFunction(([w,h])=>innerWidth===w && innerHeight===h &&
      matchMedia('(width: '+w+'px) and (height: '+h+'px)').matches,[width,height]);
    await p.evaluate(async()=>{
      await document.fonts.ready;
      // Resizing across an aspect-ratio breakpoint can take an extra
      // style/layout pass. Require three consecutive equivalent rectangles.
      let previous='',stable=0;
      for(let i=0;i<30;i++){
        await new Promise(resolve=>requestAnimationFrame(resolve));
        const metrics=['.intro','.signal','.cta','.topbar'].map(sel=>{
          const r=document.querySelector(sel).getBoundingClientRect();return [r.x,r.y,r.width,r.height];
        }).flat().join(',');
        if(previous===metrics)stable++;else stable=0;
        if(stable>=2)return;
        previous=metrics;
      }
      throw Error('Layout did not settle');
    });
    const state=await p.evaluate(()=>{
      const root=document.documentElement;
      const rect=q=>document.querySelector(q).getBoundingClientRect();
      const issues=[];
      if(root.scrollWidth>root.clientWidth+1)issues.push('page overflow '+root.scrollWidth);
      if([...document.querySelectorAll('.cta a')].some(el=>Math.abs(el.getBoundingClientRect().top-rect('.cta a:first-child').top)>1))issues.push('cta wraps');
      const els=['.lead','.project-card h3','.tools','.slider','.modal-tools','.scene-controls','.disciples','.disciplines','h1','.hero-foot','.sim-actions','.repo-tile','.area','.key','.clock','.location','.choices','.topbar','.interests','.graphic','.study','.connect','.footer-bar','.calendar','.contact-links'];
      els.push('.areas','.area-label','.area-project','.area-tools','.oss-card','.oss-header','.oss-grid','.oss-keys','.oss-links','.resume','.resume-actions','.route-description');
      document.querySelectorAll(els.join(',')).forEach(el=>{
        if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)issues.push(el.className+' overflows '+(el.scrollWidth-el.clientWidth));
      });
      if(rect('nav').width>0 && (rect('.brand').right+8>rect('nav').left || rect('nav').right+8>rect('.actions').left))issues.push('nav overlap');
      if(innerWidth>760 && rect('.intro').bottom>rect('.signal').top+rect('.signal').height*.14 &&
        rect('.intro').right>rect('.signal').left+rect('.signal').width*.16)issues.push('art overlap');
      if(innerWidth<=760 && rect('.scene-controls').width<1)issues.push('controls hidden');
      return {issues,hero:Math.round(rect('#home').height),text:Math.round(rect('.intro').height)};
    });
    report.layouts.push({lang,width,...state});
  }
  await p.close();
}
async function interactions(browser,url,lang,mobile){
  const viewport=mobile?{width:390,height:844}:{width:1440,height:900};
  const p=await browser.newPage({viewport,reducedMotion:'reduce',hasTouch:mobile,colorScheme:'dark'});
  watch(p);
  const id=lang+'-'+(mobile?'mobile':'desktop');
  const view={id};
  report.views.push(view);
  const q=s=>p.locator(s);
  const click=s=>q(s).click();
  await open(p,url);
  view.renderer=await q('.signal').getAttribute('data-renderer');
  equal('language',await q('html').getAttribute('lang'),lang);
  equal('keywords',(await q('.disciplines').textContent()).trim(),lang==='en'?'Robotics / AI Agents / Software':'机器人 / AI 智能体 / 软件开发');
  ok('reduced motion',await q('[data-pause]').evaluate(b=>b.classList.contains('stopped')));
  ok('fonts loaded',await p.evaluate(()=>document.fonts.check('600 20px Manrope')&&document.fonts.check('12px Plex')));
  ok('no video preload',await p.evaluate(()=>!performance.getEntriesByType('resource').some(r=>r.name.includes('.mp4'))));
  await shot(p,id+'-home');
  await audit(p,id+'-dark');
  await click('[data-next]');
  equal('trefoil',await q('[data-count]').innerText(),'02');
  await click('[data-next]');
  equal('torus',await q('[data-count]').innerText(),'03');
  await click('[data-next]');
  equal('wrap forward',await q('[data-count]').innerText(),'01');
  await click('[data-prev]');
  equal('wrap backward',await q('[data-count]').innerText(),'03');
  await click('[data-next]');
  await click('[data-pause]');
  await p.waitForTimeout(120);
  ok('manual play',await q('[data-pause]').evaluate(b=>!b.classList.contains('stopped')));
  await click('[data-pause]');
  const canvas=q('.signal canvas'), bounds=await canvas.boundingBox();
  // A mobile canvas can extend past the side gutters. Clip the visible part,
  // since browser screenshot APIs reject negative clip origins.
  const clip={x:Math.ceil(bounds.x+bounds.width*.14),y:Math.ceil(bounds.y+bounds.height*.16),
    width:Math.floor(bounds.width*.72),height:Math.floor(bounds.height*.68)};
  const capture=async label=>{
    const buf=await p.screenshot({clip});
    if(output&&process.env.DEBUG_SHAPES)fs.writeFileSync(path.join(output,id+'-'+label+'.png'),buf);
    const uniforms=await canvas.evaluate(el=>{
      const gl=el.getContext('webgl2');
      if(!gl)return null;
      const program=gl.getParameter(gl.CURRENT_PROGRAM);
      return ['weights','rotation','time','scale','paper'].map(key=>{
        const u=gl.getUniform(program,gl.getUniformLocation(program,key));
        return typeof u==='number'?u:Array.from(u);
      });
    });
    return {buf,uniforms};
  };
  async function compare(label,initial,same){
    const current=await capture(label);
    if(initial.uniforms){
      if(same)assert.deepEqual(current.uniforms,initial.uniforms,label+' GPU state');
      else assert.notDeepEqual(current.uniforms[1],initial.uniforms[1],label+' GPU rotation');
    }
    // Compositor dithering can change dark gradient pixels by 1–3 levels
    // even with identical shader uniforms. Compare decoded RGB channels.
    const delta=initial.buf.equals(current.buf)?{max:0,mean:0}:await p.evaluate(async images=>{
      const pix=await Promise.all(images.map(async source=>{
        const img=new Image();img.src='data:image/png;base64,'+source;await img.decode();
        const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
        const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
        return ctx.getImageData(0,0,c.width,c.height).data;
      }));
      if(pix[0].length!==pix[1].length)throw Error('Frame sizes differ');
      let max=0,sum=0;
      for(let i=0;i<pix[0].length;i++) {
        if(i%4===3)continue;
        const d=Math.abs(pix[0][i]-pix[1][i]);max=Math.max(max,d);sum+=d;
      }
      return {max,mean:sum/(pix[0].length*.75)};
    },[initial.buf.toString('base64'),current.buf.toString('base64')]);
    (view.frames??={})[label]=delta;
    ok(label,same?(delta.max<=4&&delta.mean<.2):(delta.mean>2&&delta.max>80),JSON.stringify(delta));
  }
  const painted=async()=>{
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
      // Wait for the compositor as well as the JavaScript frame, especially
      // on software renderers and when several test browsers share one GPU.
      document.querySelector('.signal canvas').getContext('webgl2')?.finish();
      requestAnimationFrame(()=>requestAnimationFrame(()=>done()));
    })));
    await p.waitForTimeout(150);
  };
  await canvas.focus();
  await p.keyboard.press('Home');
  await painted();
  const first=await capture('first');
  await p.waitForTimeout(230);
  await compare('paused',first,true);
  await p.keyboard.press('ArrowRight');await painted();
  await compare('rotated',first,false);
  await p.keyboard.press('Home');await painted();
  await compare('reset',first,true);
  await p.mouse.move(bounds.x+bounds.width/2,bounds.y+bounds.height/2);
  await p.mouse.down();
  await p.mouse.move(bounds.x+bounds.width*.64,bounds.y+bounds.height*.6,{steps:6});
  await p.mouse.up();await painted();
  await compare('drag',first,false);
  const chooseMode=async mode=>{
    await click('.theme');
    await click('[data-mode="'+mode+'"]');
    equal('theme preference',await q('html').getAttribute('data-preference'),mode);
    equal('active mode',await q('[data-mode][aria-pressed=true]').getAttribute('data-mode'),mode);
  };
  const color=async name=>{
    await p.waitForFunction(c=>document.documentElement.dataset.theme===c,name);
    equal('theme color',await q('meta[name=theme-color]').getAttribute('content'),name==='dark'?'#070e19':'#f7fbff');
    equal('page scheme',await q('html').evaluate(el=>getComputedStyle(el).colorScheme),name);
  };
  await color('dark');
  equal('starts with system',await q('html').getAttribute('data-preference'),'system');
  await p.emulateMedia({colorScheme:'light'});await color('light');
  await p.waitForTimeout(300);
  await audit(p,id+'-light');
  await shot(p,id+'-light');
  await click('.theme');
  await shot(p,id+'-theme');
  await audit(p,id+'-theme');
  await p.keyboard.press('Escape');
  ok('dismiss theme picker',await q('#themes').isHidden());
  await chooseMode('light');
  await p.emulateMedia({colorScheme:'dark'});await color('light');
  await p.reload();await p.waitForSelector('.signal.ready',{state:'attached'});
  equal('remember theme',await q('html').getAttribute('data-theme'),'light');
  await chooseMode('dark');
  await p.emulateMedia({colorScheme:'light'});await color('dark');
  await chooseMode('system');await color('light');
  equal('unpin theme',await p.evaluate(()=>localStorage.getItem('siri.theme')),null);
  await p.emulateMedia({colorScheme:'dark'});await color('dark');
  await click('.cta [data-resume]');
  const dialog=q('.resume-preview');
  ok('resume preview',await dialog.isVisible());
  const sheet=q('.sheet');
  await q('.sheet img').evaluate(img=>img.decode());
  equal('one-page preview',await q('.sheet img').evaluate(i=>i.naturalWidth),1440);
  await shot(p,id+'-resume');
  await audit(p,id+'-resume');
  // Keep the same line under the pointer even when a taller dialog recenters.
  const before=await sheet.boundingBox();
  const x=Math.round(before.x+111),y=Math.round(before.y+205);
  if(mobile)await p.touchscreen.tap(x,y);
  else await p.mouse.click(x,y);
  ok('resume zoom',await sheet.evaluate(e=>e.clientWidth>e.parentElement.clientWidth));
  const after=await sheet.boundingBox();
  const dx=after.x+(x-before.x)*after.width/before.width-x;
  const dy=after.y+(y-before.y)*after.height/before.height-y;
  ok('resume zoom anchor',Math.abs(dx)<2&&Math.abs(dy)<2,JSON.stringify({dx,dy}));
  await sheet.press('Enter');
  equal('resume keyboard zoom out',await sheet.getAttribute('aria-pressed'),'false');
  await sheet.press('Space');
  equal('resume keyboard zoom in',await sheet.getAttribute('aria-pressed'),'true');
  await p.keyboard.press('Escape');
  ok('resume closes',await dialog.isHidden());
  equal('resume focus',await p.evaluate(()=>document.activeElement.hasAttribute('data-resume')),true);
  const cv=await p.request.get(new URL(await q('.resume-actions [download]').getAttribute('href'),p.url()).href);
  equal('resume MIME',cv.headers()['content-type'].split(';')[0],'application/pdf');
  ok('resume PDF',(await cv.body()).subarray(0,5).toString()==='%PDF-');
  if(mobile){
    await click('.nav-trigger');
    ok('open menu',await q('nav').isVisible());
    await p.keyboard.press('Escape');
    ok('escape menu',!await q('nav').isVisible());
    await click('.nav-trigger');
    await click('nav [href="#projects"]');
    ok('menu closes',!await q('nav').isVisible());
  }else await click('.cta .primary');
  await p.waitForTimeout(120);
  equal('projects nav',await q('nav [aria-current]').getAttribute('href'),'#projects');
  await shot(p,id+'-projects');
  for(const name of ['cleantext','codetrail','alpha','recallforge']){
    const card='.project-card [data-project="'+name+'"]';
    await click(card);
    const d=q('dialog[open]');
    await d.waitFor();
    equal('open dialog',await d.getAttribute('id'),'project-'+name);
    ok('modal focus',await d.evaluate(el=>el.contains(document.activeElement)));
    ok('no modal overflow',await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    if(name==='cleantext'){
      await click('[data-demo=pipeline] [data-option="1"]');
      ok('change runtime',await q('[data-demo=pipeline] [data-result="1"]').isVisible());
      await audit(p,id+'-dialog');
    }else if(name==='codetrail'){
      await click('[data-step]');
      equal('graph step 2',await q('[data-result-code]').innerText(),'dist[1] = 9');
      await click('[data-step]');
      equal('graph step 3',await q('[data-result-code]').innerText(),'dist[1] = 3');
      await click('[data-step]');
      equal('graph restart',await q('[data-result-code]').innerText(),'dist[1] = ∞');
    }else if(name==='alpha'){
      await click('[data-demo=study] [data-option="1"]');
      equal('paired return count',await q('[data-demo=study] [data-result="1"] strong').innerText(),'42 / 60');
      await click('[data-demo=study] [data-option="2"]');
      equal('filter unpriced',await q('[data-demo=study] [data-result="2"] strong').innerText(),'34 / 48');
    }else{
      for(const index of [2,1,0]){
        await click('[data-demo=quiz] [data-option="'+index+'"]');
        ok('quiz feedback',await q('.feedback [data-result="'+index+'"]').isVisible());
      }
    }
    await shot(p,id+'-'+name);
    if(name==='codetrail')await p.goBack();
    else if(name==='cleantext')await p.keyboard.press('Escape');
    else await d.locator('.close').click();
    await q('dialog[open]').waitFor({state:'hidden'});
    await p.waitForFunction(()=>!location.hash.startsWith('#project-'));
    await p.waitForTimeout(100);
    equal('returns focus',await p.evaluate(()=>document.activeElement.dataset.project),name);
  }
  await jump(p,'#research');
  const checkQuestion=async()=>equal('view question',await q('.study .question').innerText(),
    await q('[data-view][aria-pressed=true]').getAttribute('data-question'));
  await checkQuestion();
  await shot(p,id+'-research');
  for(const value of [50,100,250,650,1000]){
    await q('#horizon').evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input'));},value);
    const data=await p.evaluate(()=>{
      const pt=id=>['cx','cy'].map(k=>Number(document.getElementById(id).getAttribute(k)));
      const a=pt('actual'),b=pt('predicted');
      return {output:document.querySelector('output').textContent,error:document.querySelector('[data-error]').textContent,expected:Math.hypot(a[0]-b[0],a[1]-b[1]).toFixed(1)+(document.documentElement.lang==='en'?' px':' 像素')};
    });
    equal('horizon',data.output,value+(lang==='en'?' ms':' 毫秒'));
    equal('error distance',data.error,data.expected);
  }
  const old=await q('#target').getAttribute('transform');
  await click('[data-run]');await p.waitForTimeout(200);await click('[data-run]');
  ok('simulation moves',(await q('#target').getAttribute('transform'))!==old);
  await click('[data-view=identity]');
  await checkQuestion();
  equal('identity permalink',new URL(p.url()).hash,'#identity');
  const points=()=>q('[data-route]:not([hidden]) circle').evaluateAll(nodes=>
    nodes.map(el=>el.getAttribute('cx')+','+el.getAttribute('cy')).sort().join(';'));
  const endpoints=await points();
  equal('two visible tracks',await q('[data-route]:not([hidden]) circle').count(),10);
  for(const path of ['1','0']){
    await click('[data-path="'+path+'"]');
    equal('same detections',await points(),endpoints);
    equal('selected path',await q('[data-route]:not([hidden])').getAttribute('data-route'),path);
    ok('route description',await q('[data-explanation="'+path+'"]').isVisible());
    equal('track A endpoint',await q('[data-route]:not([hidden]) .target-id').first().getAttribute('y'),path==='1'?'92':'256');
  }
  await shot(p,id+'-identity');
  await audit(p,id+'-identity');
  await click('[data-view=field]');
  await checkQuestion();
  equal('field permalink',new URL(p.url()).hash,'#route');
  ok('navigation notes',await q('.study details').nth(2).evaluate(d=>d.open));
  for(const [index,steps] of [[0,14],[2,22],[1,18]]){
    const choice=q('[data-block]').nth(index);
    await choice.click();
    equal('selected scenario',await choice.getAttribute('aria-pressed'),'true');
    const path=q('[data-lanes]:not([hidden]) .field-track');
    // The straight route has a zero-height SVG bounding box, even with a wide stroke.
    ok('route visible',await path.evaluate(el=>{
      const style=getComputedStyle(el);
      return el.getBoundingClientRect().width>0&&style.visibility==='visible'&&
        style.stroke!=='none'&&parseFloat(style.strokeWidth)>0;
    }));
    equal('route steps',await path.evaluate(el=>el.points.numberOfItems-1),steps);
    ok('visible distance', (await q('[data-travel]:visible strong').innerText()).includes(String(steps)));
  }
  await shot(p,id+'-field');
  await audit(p,id+'-field');
  await click('[data-view=clip]');
  await checkQuestion();
  ok('localized video',await q('video').evaluate((v,suffix)=>v.src.endsWith('pestmotion'+suffix+'.mp4')&&
    v.poster.endsWith('pestmotion-poster'+suffix+'.png'),lang==='en'?'':'-zh'));
  equal('jump permalink',new URL(p.url()).hash,'#jump');
  await p.waitForFunction(()=>{const v=document.querySelector('video');return v.error||v.currentTime>.15;},null,{timeout:14000}).catch(()=>{});
  view.video=await q('video').evaluate(v=>({duration:v.duration,seconds:v.currentTime,width:v.videoWidth,height:v.videoHeight,error:v.error?.message||null}));
  await shot(p,id+'-replay');
  for(const [index,time] of [7.36,10.08,12.16,13.76].entries()){
    const button=q('[data-seek]').nth(index);
    await button.click();
    await p.waitForFunction(t=>{
      const v=document.querySelector('video');
      return !v.seeking && v.paused && v.readyState>=2 && Math.abs(v.currentTime-t)<.04;
    },time);
    equal('selected key frame',await button.getAttribute('aria-current'),'true');
    ok('unobstructed freeze frame',await q('video').evaluate(v=>!v.controls));
    if(index>=2)await shot(p,id+(index===2?'-descent':'-landing'));
  }
  await audit(p,id+'-jump');
  await click('.continue-video');
  await p.waitForFunction(()=>{const v=document.querySelector('video');return v.controls && !v.paused;});
  ok('restore native controls',await q('.continue-video').isHidden());
  await click('[data-view=sim]');
  ok('video stops',await q('video').evaluate(v=>v.paused));
  for(const i of [1,2,0]){
    await q('.study summary').nth(i).click();
    ok('research disclosure',await q('.study details').nth(i).evaluate(d=>d.open));
  }
  await p.keyboard.press('/');
  equal('filter shortcut',await p.evaluate(()=>document.activeElement.id),'filter');
  const table=p.getByRole('table',{name:lang==='en'?'Technical toolkit':'技术栈'});
  equal('table columns',await table.getByRole('columnheader').count(),3);
  equal('table areas',await table.getByRole('rowheader').count(),11);
  equal('table project links',await table.getByRole('link').count(),11);
  await q('#filter').fill('rOs2');
  equal('filter match',await q('.area:visible').count(),1);
  equal('tool highlight',await q('.area:visible .hit').innerText(),'ROS 2 Jazzy');
  await q('#filter').fill('wasm');
  ok('tool shorthand',await q('.area:visible .tools .hit').filter({hasText:'WebAssembly'}).count()>0);
  await q('#filter').fill('PestMotion');
  ok('project filter',await q('.area:visible').count()>0&&await q('.area:visible .area-project').evaluateAll(cells=>cells.every(c=>c.textContent.includes('PestMotion'))));
  await q('#filter').fill(lang==='en'?'encryption':'代码加密');
  equal('code protection filter',await q('.area:visible').count(),1);
  equal('code protection example',await q('.area:visible .area-project').innerText().then(t=>t.trim()),'CodeTrail');
  await q('#filter').fill('no-such-library-123');
  ok('filter empty',await q('.empty').isVisible());
  await q('#filter').fill('');
  equal('filter restored',await q('.area:visible').count(),11);
  await jump(p,'#toolkit');
  await shot(p,id+'-toolkit');
  for(let i=0;i<11;i++){
    const row=q('.area').nth(i);
    if(i===0)await row.locator('summary').press('Enter');
    else await row.locator('summary').click();
    ok('tool disclosure',await row.locator('p').isVisible());
    ok('expanded row fits',await row.locator('p').evaluate(el=>el.scrollWidth<=el.clientWidth+2));
    await row.locator('summary').click();
    ok('tool collapse',await row.locator('p').isHidden());
  }
  await jump(p,'#about');
  await shot(p,id+'-about');
  equal('calendar cells',await q('.days i').count(),require('../src/activity.json').counts.length);
  equal('about nav',await q('nav [aria-current]').getAttribute('href'),'#about');
  // Browser automation can try to center a sticky header before a locator
  // click, scrolling up by half the viewport and changing the active section.
  // Click its actual visible position, as a reader would.
  const toggleLanguage=async(hash)=>{
    await p.waitForFunction(expected=>document.querySelector('.language').hash===expected,hash);
    const r=await q('.language').boundingBox();
    assert(r.y>0&&r.y+r.height<viewport.height);
    if(mobile)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
    else await p.mouse.click(r.x+r.width/2,r.y+r.height/2);
  };
  for(const hash of ['#about','#resume','#open-source']){
    if(hash==='#resume'){
      await p.evaluate(()=>{location.hash='#resume'});
      await p.waitForFunction(()=>document.querySelector('.language').hash==='#resume');
      await shot(p,id+'-internship');
      await click('.resume-actions [data-resume]');
      equal('reset zoom',await sheet.getAttribute('aria-pressed'),'false');
      await click('.resume-preview .close');
    }
    if(hash==='#open-source'){
      await p.evaluate(()=>{location.hash='#open-source'});
      await p.waitForFunction(()=>document.querySelector('.language').hash==='#open-source');
      equal('contribution parent nav',await q('nav [aria-current]').getAttribute('href'),'#about');
      equal('contribution links',await q('#open-source a[href^="https://github.com/farion1231/cc-switch/"]').count(),3);
      equal('submitted contribution',await q('.oss-status').innerText(),lang==='en'?'PR submitted':'已提交 PR');
      await shot(p,id+'-open-source');
    }
    for(const locale of [lang==='en'?'zh-CN':'en',lang]){
      await toggleLanguage(hash);
      await p.waitForFunction(expected=>document.documentElement.lang===expected,locale);
      await p.waitForFunction(h=>document.querySelector('.language').hash===h,hash);
      equal('language retains section',new URL(p.url()).hash,hash);
      ok('translated target in view',await q(hash).evaluate(el=>{
        const {top,bottom}=el.getBoundingClientRect();
        return top<innerHeight&&bottom>document.querySelector('.masthead').getBoundingClientRect().bottom;
      }));
    }
    equal('language round trip',await q('html').getAttribute('lang'),lang);
  }
  for(const [hash,tab] of [['#identity','identity'],['#route','field'],['#jump','clip']]){
    await p.evaluate(h=>{location.hash=h;},hash);
    for(const locale of [lang==='en'?'zh-CN':'en',lang]){
      await toggleLanguage(hash);
      await p.waitForFunction(expected=>document.documentElement.lang===expected,locale);
      await p.waitForFunction(h=>document.querySelector('.language').hash===h,hash);
      equal('deep link view',await q('.workbench [data-view][aria-pressed=true]').getAttribute('data-view'),tab);
      await checkQuestion();
      ok('no auto-play on language switch',await q('video').evaluate(v=>v.paused));
    }
  }
  // A deep link opens the poster without preloading any MP4 data.
  await q('[data-seek]').nth(1).click();
  await p.waitForFunction(()=>{
    const v=document.querySelector('video');
    return !v.seeking && v.paused && v.readyState>=2 && Math.abs(v.currentTime-10.08)<.04;
  },null,{timeout:15000});
  equal('direct seek from poster',await q('[data-seek][aria-current=true]').innerText(),lang==='en'?'Apex':'最高点');
  await click('.footer-bar a:last-child');
  await p.waitForTimeout(100);
  equal('back to top',await p.evaluate(()=>Math.round(scrollY)),0);
  await p.close();
}
async function fallback(browser,url){
  const p=await browser.newPage({reducedMotion:'reduce'});
  watch(p);
  await p.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==='webgl2'?null:get.call(this,type,...args);
    };
  });
  await open(p,url);
  equal('2D fallback',await p.locator('.signal').getAttribute('data-renderer'),'canvas');
  await p.locator('[data-next]').click();
  equal('fallback switch',await p.locator('[data-count]').innerText(),'02');
  await shot(p,'fallback');
  await p.close();
  const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:375,height:812}});
  watch(plain);await plain.goto(url);
  ok('static fallback',await plain.locator('.signal img').evaluate(el=>el.naturalWidth>0));
  equal('no-js projects',await plain.locator('.project-card a[href^="https://github.com/"]').count(),4);
  ok('no-js resume',await plain.locator('.cta a[href$=".pdf"]').isVisible());
  ok('no-js replay',await plain.locator('video').isVisible());
  equal('no-js table',await plain.locator('#toolkit-table tbody tr').count(),11);
  await plain.locator('.area summary').first().click();
  ok('no-js details',await plain.locator('.area p').first().isVisible());
  ok('no-js contribution',await plain.locator('#open-source a[href$="/pull/11056"]').isVisible());
  await plain.close();
}
(async()=>{
  const server=process.env.SITE_URL?{url:process.env.SITE_URL,close(){}}:await start();
  let browser;
  try{
    if(output)fs.mkdirSync(output,{recursive:true});
    browser=await pw[engine].launch({channel});
    report.version=browser.version();
    for(const [lang,route] of [['en',''],['zh-CN','zh/']]){
      await layouts(browser,server.url+route,lang);
      for(const mobile of [false,true])await interactions(browser,server.url+route,lang,mobile);
    }
    await fallback(browser,server.url);
    const issues=report.layouts.filter(l=>l.issues.length);
    const violations=report.accessibility.filter(a=>a.violations.length);
    assert.deepEqual(issues,[],'Layout issues '+JSON.stringify(issues));
    assert.deepEqual(violations,[],'Accessibility issues '+JSON.stringify(violations));
    assert.deepEqual(report.errors,[]);
    for(const view of report.views)ok('video playback',view.video.seconds>0 && view.video.width===1600 && view.video.height===900 && Math.abs(view.video.duration-15)<.05,JSON.stringify(view));
  }finally{
    if(browser)await browser.close();server.close();
    if(output)fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));
    const summary={engine:channel||engine,version:report.version,checks:Object.values(report.tests).reduce((s,n)=>s+n,0),layouts:report.layouts.length,layoutErrors:report.layouts.filter(l=>l.issues.length).length,views:report.views.length,axe:report.accessibility.length,errors:report.errors.slice(0,3)};
    console.log(JSON.stringify(summary));
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
