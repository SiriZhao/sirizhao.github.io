/* Prediction and tracking diagrams, plus the recorded Studio replay. */
(() => {
  'use strict';
  const $=sel=>document.querySelector(sel);
  const board=$('.workbench');
  const video=board.querySelector('video');
  const horizon=$('#horizon'), play=$('[data-run]');
  const viewButtons=board.querySelectorAll('[data-view]');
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
    $('[data-error]').textContent=error.toFixed(1)+' px';
  }
  function update() {
    $('output[for=horizon]').textContent=horizon.value+' ms';render();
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
  const fragments={sim:'#research',identity:'#identity',clip:'#jump'};
  const panels=board.querySelectorAll('[data-display]');
  function selectView(view,fromButton=false){
    viewButtons.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.view===view)));
    panels.forEach(el=>{el.hidden=el.dataset.display!==view;});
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
  followFragment();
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
