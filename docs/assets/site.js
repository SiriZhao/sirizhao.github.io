(() => {
  'use strict';
  const root=document.documentElement;
  const theme=document.querySelector('.theme');
  const menu=document.querySelector('.nav-trigger');
  const nav=document.getElementById('primary');
  function applyTheme(mode){
    root.dataset.theme=mode;
    const label=theme.dataset[mode==='dark'?'light':'dark'];
    theme.setAttribute('aria-label',label);
    theme.title=label;
    document.querySelector('meta[name=theme-color]').content=mode==='dark'?'#070e19':'#f7fbff';
    window.dispatchEvent(new Event('themechange'));
  }
  applyTheme(root.dataset.theme);
  theme.addEventListener('click',()=>{
    applyTheme(root.dataset.theme==='dark'?'light':'dark');
    try{localStorage.setItem('siri.theme',root.dataset.theme);}catch{}
  });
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
    const hash=atContribution?'#open-source':chapters[current].dataset.fragment||section;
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
