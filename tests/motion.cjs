// Measures draw submissions in a foreground browser. It is not a device FPS benchmark.
const {start}=require('../scripts/server.cjs');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const wait=ms=>new Promise(done=>setTimeout(done,ms));
(async()=>{
  const server=process.env.SITE_URL?{url:process.env.SITE_URL,close(){}}:await start();
  let browser;
  const data=[];
  try{
    browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined});
    for(const [width,height,dpr,mobile] of [[1440,900,1,false],[390,844,3,true]]) {
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:mobile,isMobile:mobile});
      await page.addInitScript(()=>{
        window.drawTimes=[];window.longFrames=[];
        const proto=WebGL2RenderingContext.prototype,draw=proto.drawElements;
        proto.drawElements=function(...args){window.drawTimes.push(performance.now());return draw.apply(this,args);};
        if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
          new PerformanceObserver(list=>window.longFrames.push(...list.getEntries().map(e=>e.duration))).observe({type:'long-animation-frame',buffered:true});
        }
      });
      await page.goto(server.url);
      await page.waitForSelector('.signal.ready',{state:'attached'});
      await page.evaluate(()=>document.fonts.ready);
      await wait(1200);
      await page.evaluate(()=>{drawTimes.length=longFrames.length=0;});
      await wait(3600);
      const report=await page.evaluate(()=>{
        const diff=drawTimes.slice(1).map((v,i)=>v-drawTimes[i]).sort((a,b)=>a-b);
        return {draws:drawTimes.length,duration:Math.round(drawTimes.at(-1)-drawTimes[0]),
          drawsPerSecond:+(diff.length*1000/(drawTimes.at(-1)-drawTimes[0])).toFixed(1),
          p95ms:+diff[Math.floor(.95*diff.length)]?.toFixed(1),longFrames:longFrames.length,
          navigationMs:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),
          bytes:performance.getEntriesByType('resource').reduce((tot,r)=>tot+r.encodedBodySize,performance.getEntriesByType('navigation')[0].encodedBodySize),
          renderer:document.querySelector('.signal').dataset.renderer};
      });
      assert(report.draws>1);
      await page.locator('[data-next]').click();
      await wait(1200);
      assert.equal(await page.locator('[data-count]').textContent(),'02');
      await page.locator('[data-pause]').click();
      await wait(200);
      const count=()=>page.evaluate(()=>drawTimes.length);
      const stopped=await count();await wait(450);
      assert.equal(await count(),stopped);
      if(mobile){
        const client=await page.context().newCDPSession(page);
        const rect=await page.locator('.signal canvas').boundingBox();
        const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
        const touch=(type,x)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:cy}]:[]});
        await touch('touchStart',cx);
        for(let i=1;i<=8;i++)await touch('touchMove',cx-i*9);
        await touch('touchEnd');
        await wait(160);
        assert(await count()>stopped);
        report.touchDrag=true;
      }
      await page.locator('[data-pause]').click();
      await page.locator('#toolkit').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
      await wait(350);
      const hidden=await count();await wait(450);
      assert.equal(await count(),hidden);
      await page.locator('#home').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
      await wait(400);
      assert(await count()>hidden);
      const contextLoss=await page.evaluate(()=>{
        const gl=document.querySelector('.signal canvas').getContext('webgl2');
        const ext=gl.getExtension('WEBGL_lose_context');
        if(!ext)return false;
        window.restoreSignal=()=>ext.restoreContext();
        ext.loseContext();return true;
      });
      if(contextLoss){
        await page.waitForSelector('.signal:not(.ready) img',{timeout:4000});
        await wait(200);
        await page.evaluate(()=>window.restoreSignal());
        await page.waitForSelector('.signal.ready canvas',{timeout:4000});
        const baseline=await count();await wait(300);
        assert(await count()>baseline);report.contextRestored=true;
      }
      const result={width,height,dpr,...report,pause:true,offscreenSuspension:true};
      data.push(result);console.log(JSON.stringify(result));
      await page.close();
    }
    if(process.env.QA_DIR)fs.writeFileSync(path.join(process.env.QA_DIR,'motion.json'),JSON.stringify(data,null,2));
  }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
