/* Explanatory simulation only. No camera, inference service or robot connection. */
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
  viewButtons.forEach(button=>button.addEventListener('click',()=>{
    viewButtons.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
    const clip=button.dataset.view==='clip';
    $('[data-display=sim]').hidden=clip;
    $('[data-display=clip]').hidden=!clip;
    $('.bench-head .eyebrow').hidden=clip;
    if(clip){
      run(false);
      video.play().catch(()=>{video.controls=true;});
    }else video.pause();
  }));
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
