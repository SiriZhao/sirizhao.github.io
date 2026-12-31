/* Prediction, tracking and navigation diagrams, plus the Studio replay. */
(() => {
  'use strict';
  const $=sel=>document.querySelector(sel);
  const board=$('.workbench');
  const video=board.querySelector('video');
  const horizon=$('#horizon'), play=$('[data-run]');
  const viewButtons=board.querySelectorAll('[data-view]');
  const forecast=$('output[for=horizon]'),residual=$('[data-error]');
  const question=$('.study .question');
  const period=2*Math.PI/.56;
  const pos=t=>[320+201*Math.sin(.56*t),166+85*Math.sin(1.12*t+.46)];
  const xy=p=>p.map(n=>n.toFixed(2)).join(' ');
  function path(a,b,count){
    const points=[];
    for(let i=0;i<=count;i++)points.push(xy(pos(a+(b-a)*i/count)));
    return 'M'+points.join('L');
  }
  const dot=(el,[x,y])=>{
    el.setAttribute('cx',x); el.setAttribute('cy',y);
  };
  $('#course').setAttribute('d',path(0,period,160));
  let t=4.83, running=false, onscreen=true, raf=0, last=0;
  function render() {
    // Only the two samples up to t enter the constant-velocity estimate.
    const dt=.08, h=Number(horizon.value)/1000;
    const now=pos(t), lastSeen=pos(t-dt);
    const predicted=now.map((n,i)=>n+(n-lastSeen[i])*h/dt);
    const actual=pos(t+h);
    const error=Math.hypot(predicted[0]-actual[0],predicted[1]-actual[1]);
    $('#past').setAttribute('d',path(t-4.4,t,76));
    $('#future').setAttribute('d',path(t,t+h,24));
    $('#projection').setAttribute('d','M'+xy(now)+'L'+xy(predicted));
    $('#residual').setAttribute('d','M'+xy(actual)+'L'+xy(predicted));
    $('#target').setAttribute('transform','translate('+xy(now)+')');
    dot($('#actual'),actual);dot($('#predicted'),predicted);
    residual.textContent=error.toFixed(1)+' '+residual.dataset.unit;
  }
  function update() {
    forecast.textContent=horizon.value+' '+forecast.dataset.unit;render();
  }
  function queue() {
    if(running && onscreen && !raf && !document.hidden)raf=requestAnimationFrame(tick);
  }
  function tick(time){
    raf=0;
    if(!running || !onscreen || document.hidden)return;
    if(last && time-last<23){queue();return;}
    t=(t+(last?Math.min(time-last,80)*.00072:0))%period;
    last=time;
    render();queue();
  }
  function run(value){
    running=value;
    play.setAttribute('aria-label',running?play.dataset.stop:play.dataset.play);
    play.classList.toggle('stopped',!running);last=0;queue();
  }
  play.addEventListener('click',()=>run(!running));
  horizon.addEventListener('input',update);
  const resume=$('.continue-video');
  function showPlayer(){
    resume.hidden=true;
    video.controls=true;
  }
  resume.addEventListener('click',()=>{
    showPlayer();
    video.focus({preventScroll:true});
    video.play().catch(showPlayer);
  });
  video.addEventListener('play',showPlayer);
  video.addEventListener('error',showPlayer);
  const fragments={sim:'#research',identity:'#identity',field:'#route',clip:'#jump'};
  const panels=board.querySelectorAll('[data-display]');
  const notes=document.querySelectorAll('.study details');
  function selectView(view,fromButton=false){
    viewButtons.forEach(el=>{
      const selected=el.dataset.view===view;
      el.setAttribute('aria-pressed',String(selected));
      if(selected)question.textContent=el.dataset.question;
    });
    panels.forEach(el=>{el.hidden=el.dataset.display!==view;});
    // The route example accompanies the navigation notes.
    notes[view==='field'?2:0].open=true;
    if(view!=='sim')run(false);
    if(view!=='clip'){video.pause();showPlayer();}
    else if(fromButton)video.play().catch(()=>{video.controls=true;});
    const hash=fragments[view];
    $('#research').dataset.fragment=hash;
    if(fromButton && location.hash!==hash)history.replaceState(history.state,'',hash);
    window.dispatchEvent(new Event('researchview'));
  }
  viewButtons.forEach(el=>el.addEventListener('click',()=>selectView(el.dataset.view,true)));
  function followFragment(){
    const view=Object.keys(fragments).find(key=>fragments[key]===location.hash);
    if(view)selectView(view);
  }
  window.addEventListener('hashchange',followFragment);
  if(Object.values(fragments).includes(location.hash))followFragment();
  else question.textContent=viewButtons[0].dataset.question;
  const routes=board.querySelectorAll('[data-path]');
  routes.forEach(button=>button.addEventListener('click',()=>{
    routes.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
    board.querySelectorAll('[data-route]').forEach(el=>{
      el.toggleAttribute('hidden',el.dataset.route!==button.dataset.path);
    });
    board.querySelectorAll('[data-explanation]').forEach(el=>{
      el.hidden=el.dataset.explanation!==button.dataset.path;
    });
  }));
  const lanes=board.querySelectorAll('[data-block]');
  lanes.forEach(button=>button.addEventListener('click',()=>{
    lanes.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
    board.querySelectorAll('[data-lanes]').forEach(el=>{
      el.toggleAttribute('hidden',el.dataset.lanes!==button.dataset.block);
    });
    board.querySelectorAll('[data-travel]').forEach(el=>{
      el.hidden=el.dataset.travel!==button.dataset.block;
    });
  }));
  const moments=board.querySelectorAll('[data-seek]');
  let pendingTime=null;
  function seek(){
    if(pendingTime===null)return;
    video.currentTime=pendingTime;
    pendingTime=null;
  }
  video.addEventListener('loadedmetadata',seek);
  moments.forEach(el=>el.addEventListener('click',()=>{
    video.pause();
    // Keep the native controls clear of the insect at the bottom of the frame.
    video.controls=false;
    resume.hidden=false;
    pendingTime=Number(el.dataset.seek);
    if(video.readyState>=HTMLMediaElement.HAVE_METADATA)seek();
    else video.preload='auto';
  }));
  function markMoment(){
    for(const el of moments){
      if(video.paused && Math.abs(video.currentTime-Number(el.dataset.seek))<.08)
        el.setAttribute('aria-current','true');
      else el.removeAttribute('aria-current');
    }
  }
  video.addEventListener('seeked',markMoment);
  video.addEventListener('play',markMoment);
  video.addEventListener('pause',markMoment);
  new IntersectionObserver(entries=>{
    onscreen=entries[0].isIntersecting;
    if(!onscreen)video.pause();
    last=0;queue();
  }).observe(board);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) video.pause();
    last=0;queue();
  });
  update();
})();
