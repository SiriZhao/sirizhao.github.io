(() => {
  'use strict';
  const root=document.documentElement;
  const theme=document.querySelector('.theme');
  const menu=document.querySelector('.nav-trigger');
  const nav=document.getElementById('primary');
  const appearance=document.querySelector('.appearance');
  const choices=document.getElementById('themes');
  const modes=choices.querySelectorAll('[data-mode]');
  const syncAppearance=()=>{
    for(const b of modes){
      const active=b.dataset.mode===root.dataset.preference;
      b.setAttribute('aria-pressed',String(active));
      if(active)theme.title=theme.getAttribute('aria-label')+' · '+b.textContent;
    }
  };
  function showChoices(open){
    choices.hidden=!open;
    theme.setAttribute('aria-expanded',String(open));
  }
  theme.addEventListener('click',()=>showChoices(choices.hidden));
  for(const b of modes)b.addEventListener('click',()=>{
    window.dispatchEvent(new CustomEvent('chooseappearance',{detail:b.dataset.mode}));
    showChoices(false);
    theme.focus({preventScroll:true});
  });
  window.addEventListener('themechange',syncAppearance);
  document.addEventListener('click',e=>{if(!appearance.contains(e.target))showChoices(false);});
  appearance.addEventListener('focusout',e=>{
    if(e.relatedTarget && !appearance.contains(e.relatedTarget))showChoices(false);
  });
  appearance.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!choices.hidden){
      showChoices(false);
      theme.focus({preventScroll:true});
    }
  });
  syncAppearance();
  const closeMenu=()=>{
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded','false');
  };
  menu.addEventListener('click',()=>{
    menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')));
  });
  document.addEventListener('click',e=>{
    if(!menu.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')) { closeMenu();menu.focus(); }
  });
  const clock=document.querySelector('.clock');
  const timeFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const updateClock=()=>{
    if(!document.hidden)clock.textContent=root.classList.contains('motion-off')?'UTC+8':timeFormatter.format(Date.now())+' UTC+8';
  };
  updateClock();
  setInterval(updateClock,1000);
  // Keep in-page links valid on file:// previews, including when switching language.
  const language=document.querySelector('.language');
  const links=Array.from(nav.querySelectorAll('a'));
  const chapters=links.map(link=>document.getElementById(link.hash.slice(1)));
  const resume=document.getElementById('resume');
  const contribution=document.getElementById('open-source');
  function syncActive() {
    const line=Math.min(innerHeight*.38,280);
    let current=0;
    chapters.forEach((chapter,i)=>{if(chapter.getBoundingClientRect().top<=line)current=i;});
    links.forEach((link,i)=>{
      if(i===current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    const target=document.documentElement.lang==='en'?'./zh/':'../';
    // The contribution belongs to About but has its own shareable fragment.
    const {top,bottom}=contribution.getBoundingClientRect();
    const atContribution=links[current].hash==='#about' && bottom>line &&
      (top<=line || (location.hash==='#open-source' && top<innerHeight && scrollY+innerHeight>=root.scrollHeight-1));
    const section=current?links[current].hash:'';
    const cv=resume.getBoundingClientRect();
    const atResume=section==='#about' && cv.top<=line && (cv.bottom>line || (location.hash==='#resume' && cv.top>0));
    const hash=atResume?'#resume':atContribution?'#open-source':chapters[current].dataset.fragment||section;
    language.setAttribute('href',target+(location.protocol==='file:'?'index.html':'')+hash);
  }
  let pending=false;
  function scheduleNav() {
    if(!pending)requestAnimationFrame(()=>{syncActive();pending=false;});
    pending=true;
  }
  window.addEventListener('scroll',scheduleNav,{passive:true});
  window.addEventListener('resize',scheduleNav);
  window.addEventListener('hashchange',scheduleNav);
  window.addEventListener('researchview',scheduleNav);
  nav.addEventListener('focusout',e=>{
    if(!nav.contains(e.relatedTarget) && e.relatedTarget!==menu)closeMenu();
  });
  menu.addEventListener('keydown',e=>{
    if(e.key==='Tab' && !e.shiftKey && nav.classList.contains('open')) {
      e.preventDefault();links[0].focus();
    }
  });
  syncActive();
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('appear');
      observer.unobserve(entry.target);
    }
  },{threshold:.04});
  document.querySelectorAll('.section-head,.project-card,.repo-tile,.study,.oss-card,.activity,.interests').forEach(el=>observer.observe(el));

  // The preview comes from the PDF. Normal links still work in a new tab or without JS.
  const preview=document.querySelector('.resume-preview');
  const sheet=preview.querySelector('.sheet');
  const viewport=preview.querySelector('.sheet-scroll');
  for(const link of document.querySelectorAll('[data-resume]')){
    if(!preview.showModal)continue;
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      preview.showModal();
      viewport.scrollTo(0,0);
    });
  }
  sheet.addEventListener('click',e=>{
    // Preserve the point being inspected when switching magnification.
    const rect=sheet.getBoundingClientRect();
    const frame=viewport.getBoundingClientRect();
    const x=e.detail?e.clientX:frame.left+viewport.clientWidth/2;
    const y=e.detail?e.clientY:frame.top+viewport.clientHeight/2;
    const u=(x-rect.left)/rect.width, v=(y-rect.top)/rect.height;
    const zoom=sheet.getAttribute('aria-pressed')!=='true';
    sheet.setAttribute('aria-pressed',String(zoom));
    const scaled=sheet.getBoundingClientRect();
    // On a phone the dialog also moves when its height changes.
    viewport.scrollBy(scaled.left+u*scaled.width-x,scaled.top+v*scaled.height-y);
  });
  preview.querySelector('.close').addEventListener('click',()=>preview.close());
  preview.addEventListener('click',e=>{if(e.target===preview)preview.close();});
  preview.addEventListener('close',()=>sheet.setAttribute('aria-pressed','false'));

  // Accessible, linkable project views. Native dialog takes care of inert
  // background content, tab containment, focus return and the Escape key.
  const dialogs=Array.from(document.querySelectorAll('.project-dialog'));
  let returnLink=null;
  function reflectDialog() {
    const current=dialogs.find(d=>location.hash==='#'+d.id);
    for(const d of dialogs) {
      if(d!==current && d.open)d.close();
    }
    if(current && !current.open){
      current.showModal();
      current.scrollTop=0;
    }else if(!current && returnLink){
      // Restoring a fragment can move focus to the section after native
      // dialog.close(). Restore the specific launcher, including toolkit links.
      const link=returnLink;
      returnLink=null;
      link.focus({preventScroll:true});
      requestAnimationFrame(()=>{
        if(!document.querySelector('dialog[open]') && (document.activeElement===document.body || chapters.includes(document.activeElement)))
          link.focus({preventScroll:true});
      });
    }
  }
  for(const a of document.querySelectorAll('[data-project]')){
    const hash='#project-'+a.dataset.project;
    a.setAttribute('href',hash);
    a.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
      e.preventDefault();
      returnLink=a;
      a.focus({preventScroll:true});
      history.pushState({fromCard:true},'',hash);
      reflectDialog();
    });
  }
  dialogs.forEach(d=>{
    d.querySelector('.close').addEventListener('click',()=>d.close());
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)d.close();
    });
    d.addEventListener('close',()=>{
      if(location.hash!=='#'+d.id || d.open)return;
      if(history.state?.fromCard)history.back();
      else{
        history.replaceState(null,'','#projects');
        document.getElementById('projects').scrollIntoView({behavior:'instant'});
        document.querySelector('[data-project="'+d.id.slice(8)+'"]').focus({preventScroll:true});
      }
    });
    const demo=d.querySelector('.demo');
    const choose=i=>demo.querySelectorAll('[data-result]').forEach(box=>box.hidden=box.dataset.result!==String(i));
    const choices=demo.querySelectorAll('[data-option]');
    choices.forEach(button=>button.addEventListener('click',()=>{
      choices.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
      choose(button.dataset.option);
    }));
    if(demo.dataset.demo==='trace'){
      const range=demo.querySelector('input');
      function updateStep(){
        const i=Number(range.value);
        demo.dataset.stepIndex=i;
        demo.querySelector('[data-step-label]').textContent=(i+1)+' / 3';
        demo.querySelector('[data-result-code]').textContent='dist[1] = '+['∞','9','3'][i];
        choose(i);
      }
      range.addEventListener('input',updateStep);
      demo.querySelector('[data-step]').addEventListener('click',()=>{
        range.value=String((Number(range.value)+1)%3);updateStep();
      });
      updateStep();
    }
  });
  window.addEventListener('popstate',reflectDialog);
  window.addEventListener('hashchange',reflectDialog);
  reflectDialog();

  const filter=document.getElementById('filter');
  const table=document.getElementById('toolkit-table');
  const rows=[...table.tBodies[0].rows];
  const result=document.querySelector('.area-result');
  const simplify=s=>s.toLowerCase().replace(/[ ._-]/g,'');
  filter.addEventListener('input',()=>{
    const query=simplify(filter.value.trim());
    let found=0;
    rows.forEach(row=>{
      const tokens=row.querySelectorAll('.tools span');
      const matches=token=>simplify(token.textContent).includes(query)||(query==='wasm'&&token.textContent==='WebAssembly');
      row.hidden=!matches(row.querySelector('.area-label'))&&!matches(row.querySelector('.area-project'))&&![...tokens].some(matches);
      if(!row.hidden)found++;
      tokens.forEach(token=>{
        token.classList.toggle('hit',!!query && matches(token));
      });
    });
    table.hidden=found===0;
    result.classList.toggle('empty',found===0);
    result.textContent=found===0?result.dataset.empty:
      root.lang==='en'?`Showing ${found} of ${rows.length} areas`:`显示 ${rows.length} 个方向中的 ${found} 个`;
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='/' && !e.metaKey && !e.ctrlKey && !e.altKey && !document.querySelector('dialog[open]') && !e.target.closest('input,textarea,select,[contenteditable]')){
      e.preventDefault();closeMenu();filter.focus({preventScroll:true});
      document.getElementById('toolkit').scrollIntoView({block:'start'});
    }
  });
})();
