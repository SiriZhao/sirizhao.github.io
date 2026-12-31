import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { icon, mark, avatar } from '../src/icons.mjs';
import { sections } from '../src/sections.mjs';

const root=resolve(fileURLToPath(new URL('../docs/',import.meta.url)));
const { rings }=createRequire(import.meta.url)('../docs/assets/geometry.js');
const save=(name,text)=>writeFileSync(resolve(root,name),text.trim().replace(/[ \t]+$/gm,'')+'\n');
const base='https://sirizhao.github.io/';
const profile='https://github.com/SiriZhao';
mkdirSync(resolve(root,'zh'),{recursive:true});
mkdirSync(resolve(root,'assets/art'),{recursive:true});

function still() {
  const body=rings(0,0,.032,-.176,0).map(({points})=>{
    const center=points[0].map((n,i)=>(n+points[18][i])/2);
    const dx=points[0][0]-center[0],dy=points[0][1]-center[1];
    const ex=points[9][0]-center[0],ey=points[9][1]-center[1];
    return `<circle r="1" vector-effect="non-scaling-stroke" transform="matrix(${[dx,dy,ex,ey,...center.slice(0,2)].map(n=>n.toFixed(2)).join(' ')})"/>`;
  }).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-375 -294 750 588"><linearGradient id="g"><stop stop-color="#53efcf"/><stop offset="1" stop-color="#508fff"/></linearGradient><g stroke="url(#g)" stroke-width="1.35" fill="#07192c" fill-opacity=".65">${body}</g></svg>`;
}

// Resolve color preference before styles paint, including on the 404 page.
function initAppearance(){
  const root=document.documentElement;
  const scheme=matchMedia('(prefers-color-scheme: dark)');
  function apply(value){
    const mode=['light','dark'].includes(value)?value:'system';
    const color=mode==='system'?(scheme.matches?'dark':'light'):mode;
    root.dataset.preference=mode;
    root.dataset.theme=color;
    document.querySelector('meta[name=theme-color]').content=color==='dark'?'#070e19':'#f7fbff';
    window.dispatchEvent(new Event('themechange'));
  }
  let saved;
  try{saved=localStorage.getItem('siri.theme');}catch{}
  apply(saved);
  root.classList.add('js');
  scheme.addEventListener('change',()=>{
    if(root.dataset.preference==='system')apply('system');
  });
  window.addEventListener('storage',e=>{
    if(e.key==='siri.theme'||e.key===null)apply(e.newValue);
  });
  window.addEventListener('chooseappearance',e=>{
    apply(e.detail);
    try{
      if(root.dataset.preference==='system')localStorage.removeItem('siri.theme');
      else localStorage.setItem('siri.theme',root.dataset.preference);
    }catch{}
  });
}
const appearance=`<meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#070e19">
  <script>(${initAppearance.toString()})();</script>`;

function page(zh) {
  const l=(en,cn)=>zh?cn:en;
  const lang=l('en','zh-CN');
  const prefix=zh?'../':'./';
  const path=base+(zh?'zh/':'');
  const title=l('Siri Zhao — Robotics, AI agents and software','Siri Zhao · 机器人、AI 智能体与软件开发');
  const description=l(
    'I study agronomy and computer science at Nanjing Agricultural University. I work on a robot that patrols soybean fields and controls insect pests with a laser. I also build tools for AI agents.',
    '我是 Siri Zhao，在南京农业大学读本科。我参与开发的智能大豆除虫机器人能自动巡检、用激光杀虫。我也为 AI 智能体和编程学习做开源工具。'
  );
  const nav=[['home','Home','首页'],['projects','Projects','项目'],['research','Research','研究'],['toolkit','Toolkit','技术栈'],['about','About','关于']];
  const navLinks=nav.map(([id,en,cn],i)=>`<a href="#${id}"${i?'':' aria-current="location"'}>${l(en,cn)}</a>`).join('');
  const data={'@context':'https://schema.org','@type':'Person',name:'Siri Zhao',url:base,sameAs:[profile],knowsAbout:['AI Agent','Robotics','Software','Computer vision','Embedded systems'],affiliation:{'@type':'CollegeOrUniversity',name:'Nanjing Agricultural University'}};
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${title}</title>
  <meta name="description" content="${description}">
  ${appearance}
  <link rel="canonical" href="${path}">
  <link rel="alternate" hreflang="en" href="${base}">
  <link rel="alternate" hreflang="zh-CN" href="${base}zh/">
  <link rel="alternate" hreflang="x-default" href="${base}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${path}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:locale" content="${l('en_US','zh_CN')}">
  <meta property="og:image" content="${base}assets/share${l('','-zh')}.png">
  <meta property="og:image:alt" content="${l('Siri Zhao · Robotics, AI agents and software','Siri Zhao · 机器人、AI 智能体与软件开发')}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}assets/site.css">
  <link rel="stylesheet" href="${prefix}assets/content.css">
  <script type="application/ld+json">${JSON.stringify(data)}</script>
  <script defer src="${prefix}assets/geometry.js"></script>
  <script defer src="${prefix}assets/signal.js"></script>
  <script defer src="${prefix}assets/site.js"></script>
  <script defer src="${prefix}assets/research.js"></script>
</head>
<body>
  <a href="#main" class="skip">${l('Skip to content','跳至正文')}</a>
  <header class="masthead">
    <div class="wrap topbar">
      <a class="brand" href="#home" aria-label="${l('Siri Zhao, home','Siri Zhao，首页')}">${mark}<span>Siri Zhao</span></a>
      <nav aria-label="${l('Main navigation','主导航')}" id="primary">${navLinks}</nav>
      <div class="actions">
        <a class="language" lang="${l('zh-CN','en')}" hreflang="${l('zh-CN','en')}" href="${l('./zh/index.html','../index.html')}" aria-label="${l('中文 · 切换至中文','EN · Switch to English')}">${icon('globe',17)}${l('中文','EN')}</a>
        <div class="divider"></div>
        <div class="appearance">
          <button type="button" class="plain theme" aria-expanded="false" aria-controls="themes" aria-label="${l('Color theme','外观模式')}">
            ${icon('system',21)}${icon('sun',21)}${icon('moon',21)}
          </button>
          <div class="theme-options" id="themes" role="group" aria-label="${l('Color theme','外观模式')}" hidden>
            ${[['system','system',l('Use system setting','跟随系统')],['light','sun',l('Light','浅色')],['dark','moon',l('Dark','深色')]].map(([key,sym,label])=>
              `<button type="button" data-mode="${key}" aria-pressed="false">${icon(sym,17)}${label}</button>`).join('')}
          </div>
        </div>
        <button type="button" class="plain nav-trigger" aria-label="${l('Navigation menu','导航菜单')}" aria-expanded="false" aria-controls="primary">${icon('menu',23)}${icon('close',23)}</button>
      </div>
    </div>
  </header>
  <main id="main">
    <noscript><div class="wrap plain-links">${navLinks}</div></noscript>
    <section id="home" class="hero" aria-labelledby="name">
      <div class="hero-ambient" aria-hidden="true"></div>
      <div class="wrap hero-inner">
        <div class="hero-body">
          <div class="intro">
            <div class="eyebrow location"><span class="beacon"></span>${l('Nanjing, China','中国 · 南京')}<span class="slash">/</span><span class="clock" aria-hidden="true">UTC+8</span></div>
            <h1 id="name">Siri Zhao<span>.</span></h1>
            <p class="disciplines">${l('Robotics <i>/</i> AI Agents <i>/</i> Software','机器人 <i>/</i> AI 智能体 <i>/</i> 软件开发')}</p>
            <p class="lead">${l('I’m an undergraduate at Nanjing Agricultural University. I study how robots track moving targets and build open-source tools for AI agents.','我在南京农业大学读本科，研究机器人怎么跟住移动的目标，也给 AI 智能体做开源工具。')}</p>
            <div class="cta">
              <a class="button primary" href="#projects">${l('Projects','探索项目')}${icon('down',18)}</a>
              <a class="button secondary" data-resume href="${prefix}assets/xinrui-zhao-resume.pdf" hreflang="zh-CN" type="application/pdf" target="_blank" rel="noopener" aria-label="${l('Résumé in Chinese, PDF','个人简历，中文 PDF')}" title="${l('Résumé in Chinese · PDF','单页简历 · PDF')}">${icon('file',17)}${l('Résumé','个人简历')}</a>
              <a class="plain hero-github" href="${profile}" target="_blank" rel="noopener" aria-label="GitHub · Siri Zhao" title="GitHub">${icon('github',22)}</a>
            </div>
          </div>
          <div class="visual">
            <div class="plot" aria-hidden="true">
              <div class="cross c1">+</div><div class="cross c2">+</div><div class="cross c3">+</div><div class="cross c4">+</div>
            </div>
            <div class="signal">
              <img width="750" height="588" src="${prefix}assets/art/loop.svg" alt="">
              <canvas width="750" height="588" role="img" tabindex="0" aria-label="${l('Interactive 3D curve. Drag or use arrow keys to rotate. Double-click or press Home to reset.','交互式三维曲线，拖动或用方向键旋转，双击或按 Home 复位。')}"></canvas>
              <span class="drag-note eyebrow">${icon('drag',14)}${l('Drag to rotate','拖动旋转')}</span>
            </div>
          </div>
        </div>
        <div class="hero-foot">
          <a href="#projects" class="scroll-note eyebrow">${icon('scroll',21)}${l('Scroll for projects','往下看项目')}</a>
          <div class="scene-controls" hidden>
            <div class="scene-info eyebrow" aria-live="polite" aria-atomic="true">
              <span class="figure">${l('FIG.','图')} <b data-count>01</b></span>
              <span class="line"></span><span data-caption data-names="${l('Signal loop|Trefoil knot|Toroidal helix','信号双环|三叶结|环面螺线')}">${l('Signal loop','信号双环')}</span>
            </div>
            <div class="scene-buttons">
              <button type="button" class="plain" data-prev aria-label="${l('Previous shape','上一个形态')}">${icon('left',18)}</button>
              <button type="button" class="plain" data-pause data-stop="${l('Pause motion','暂停动画')}" data-start="${l('Play motion','播放动画')}" aria-label="${l('Pause motion','暂停动画')}">${icon('pause',16)}${icon('play',16)}</button>
              <button type="button" class="plain" data-next aria-label="${l('Next shape','下一个形态')}">${icon('right',18)}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
    ${sections(l,zh,prefix)}
  </main>
</body>
</html>`;
}

save('assets/avatar.svg',avatar);
save('assets/favicon.svg',avatar.replace('width="460"', 'rx="101" width="460"'));
save('assets/art/loop.svg',still());
save('index.html',page(false));
save('zh/index.html',page(true));
save('robots.txt',`User-agent: *
Allow: /
Sitemap: ${base}sitemap.xml`);
save('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${base}</loc></url>
  <url><loc>${base}zh/</loc></url>
</urlset>`);
save('404.html',`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>404 · Siri Zhao</title>
${appearance}
<link rel="icon" href="/assets/favicon.svg">
<link rel="stylesheet" href="/assets/site.css">
<style>main{min-height:100svh;display:grid;place-content:center;padding:28px}h1{font-size:clamp(86px,15vw,160px)}.eyebrow{color:var(--accent)}.wrap404{max-width:780px}p{color:var(--text)}.brand{margin-bottom:3rem}</style></head>
<body><main><div class="wrap404"><a class="brand" href="/">${mark} Siri Zhao</a>
<div class="eyebrow">Page not found</div><h1>404<span>.</span></h1>
<p>This address doesn’t point to a page. <span lang="zh-CN">没有找到这个页面。</span></p>
<div class="cta"><a class="button primary" href="/">Home ${icon('right',18)}</a><a class="button secondary" href="/zh/" lang="zh-CN">中文首页 ${icon('right',18)}</a></div>
</div></main></body></html>`);
