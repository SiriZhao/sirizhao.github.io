// The link preview uses the same live mesh, font and vector mark as the site.
const {chromium}=require('playwright');
const {start}=require('./server.cjs');
const path=require('node:path');
(async()=>{
  const server=await start();
  let browser;
  try{
    browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined});
    for(const zh of [false,true]){
      const page=await browser.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce',colorScheme:'dark'});
      await page.goto(server.url+(zh?'zh/':''));
      await page.locator('.signal.ready').waitFor();
      await page.addStyleTag({content:`
        .masthead,.hero-foot,.lead,.cta,.location,.chapter,footer,.hero~*{display:none}
        .hero-inner{min-height:630px;width:calc(100% - 144px)}
        .hero-body{padding:0}.visual{top:50%;width:66%;right:-8%}
        .intro h1{margin:26px 0 17px -.04em;font-size:104px}
        .disciplines{font-size:25px}
        .intro .stamp{display:flex;align-items:center;gap:13px;color:var(--accent);font:17px var(--mono)}
        .stamp .mark{width:33px;height:33px}
      `});
      await page.evaluate(async()=>{
        const stamp=document.createElement('div');
        stamp.className='stamp';stamp.append(document.querySelector('.mark').cloneNode(true),'sirizhao.github.io');
        document.querySelector('.intro').prepend(stamp);
        await document.fonts.ready;
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      });
      await page.screenshot({path:path.resolve(__dirname,zh?'../docs/assets/share-zh.png':'../docs/assets/share.png')});
      await page.close();
    }
  }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
