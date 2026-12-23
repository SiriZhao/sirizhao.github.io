/* WebGL 2 renderer for Siri Zhao's profile. No external libraries or textures. */
(() => {
  'use strict';
  const geom = window.SignalGeometry;
  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec4 param;
    layout(location=1) in vec4 p0;
    layout(location=2) in vec3 a0;
    layout(location=3) in vec3 b0;
    layout(location=4) in vec4 p1;
    layout(location=5) in vec3 a1;
    layout(location=6) in vec3 b1;
    layout(location=7) in vec4 p2;
    layout(location=8) in vec3 a2;
    layout(location=9) in vec3 b2;
    uniform vec3 weights;
    uniform vec3 rotation;
    uniform float time;
    uniform float scale;
    uniform float pointScale;
    out vec3 vNormal;
    out vec4 vPos;
    out vec4 vParam;
    const float TAU=6.283185307;
    mat2 rot(float a){ float s=sin(a), c=cos(a); return mat2(c,s,-s,c); }
    vec3 orient(vec3 p){
      p.xz=rot(-rotation.x)*p.xz;
      p.yz=rot(rotation.y)*p.yz;
      p.xy=rot(rotation.z)*p.xy;
      return p;
    }
    void main(){
      float t = param.x*TAU;
      float angle=param.y*TAU;
      vec4 center=weights.x*p0+weights.y*p1+weights.z*p2;
      vec3 axis=weights.x*a0+weights.y*a1+weights.z*a2;
      vec3 other=weights.x*b0+weights.y*b1+weights.z*b2;
      float seed=param.w;
      float radius=center.w*(1.0+.047*sin(4.*t+time)+.02*sin(7.*t-time*.44));
      if(param.z>0.){
        angle+=time*(.045+.19*seed);
        radius+=param.z*(.87+.17*sin(seed*75.+time*.5));
      }
      vec3 n=orient(axis*cos(angle)+other*sin(angle));
      vec3 p=orient(center.xyz)+n*radius;
      float w=1.-p.z/970.;
      gl_Position=vec4(p.x*scale/375.,-p.y*scale/294.,-p.z/650.,w);
      vPos=vec4(p, w);
      vNormal=n;
      vParam=param;
      gl_PointSize=pointScale*mix(.55,2.85,pow(seed,3.))/w;
    }`;
  const fragment = `#version 300 es
    precision highp float;
    in vec3 vNormal;
    in vec4 vPos;
    in vec4 vParam;
    uniform float time;
    uniform float paper;
    out vec4 outColor;

    // Subpixel line coverage on the curved surface. Capping the frequency
    // at grazing angles avoids moire on narrow and high-density displays.
    float line(float coordinate, float width) {
      float d=abs(fract(coordinate+.5)-.5);
      float px=max(.0001,fwidth(coordinate));
      float v=1.-smoothstep(max(0.,width-.52),width+.52,d/px);
      return mix(v,min(.54,width*.82),smoothstep(.28,.96,px));
    }
    void main(){
      float t=vParam.x*6.2831853;
      float a=vParam.y*6.2831853;
      vec3 n=normalize(vNormal);
      vec3 toEye=normalize(vec3(-vPos.xy,970.-vPos.z));
      float facing=abs(dot(n,toEye));
      float rim=pow(1.-facing,2.5);
      float z=clamp(.57+vPos.z/315.,0.,1.);
      float light=clamp(.5+.5*dot(n,normalize(vec3(-.32,-.85,.61))),0.,1.);
      float tone=clamp(.49-.46*sin(t+.37) + .22*sin(a*1.0-t*2.+time*.23) - .12*n.y,0.,1.);
      vec3 blue=mix(vec3(.19,.44,1.),vec3(.035,.23,.77),paper);
      vec3 cyan=mix(vec3(.08,.79,1.),vec3(.0,.43,.70),paper);
      vec3 mint=mix(vec3(.32,1.,.80),vec3(.0,.55,.51),paper);
      vec3 tint=mix(mix(blue,cyan,smoothstep(.04,.62,tone)),mint,smoothstep(.58,1.,tone));
      if (vParam.z>0.) {
        float r=length(gl_PointCoord-.5);
        float sparkle=.57+.43*sin(time*(.6+vParam.w)+vParam.w*124.);
        float alpha=(1.-smoothstep(.18,.5,r))*(.17+.76*sparkle)*(1.-smoothstep(60.,174.,vParam.z));
        outColor=vec4(mix(tint,vec3(.94,1.,1.),.18*(1.-paper)),alpha);
        return;
      }

      float pulse=pow(.5+.5*cos(3.*t+time*1.07+sin(a+time*.38)*1.15),9.);
      float longitudinal=vParam.y * 58.+vParam.x*8.-time*.27+sin(3.*t+time*.36)*.90;
      float ring=vParam.x * 164.-time*1.85;
      float wire=line(ring,.69);
      float strand=line(longitudinal,.42);
      float band=pow(.5+.5*cos(a*3.+t*6.+time*.38),5.);
      float glint=pow(max(0.,dot(n,normalize(vec3(-.34,-.64,.84)))),14.);
      float intensity=.48+.38*light+.26*z+.15*band;
      float emissive=wire*intensity*(.78+.28*pulse)+strand*(.10+.20*band+.21*pulse);
      vec3 shade=vec3(.007,.032,.097)+tint*(.035+.082*band+.065*light+.068*pulse);
      vec3 color=shade+tint*emissive+rim*tint*.60;
      color+=vec3(.6,.87,1.)*(glint*(.18+.28*wire)+pow(rim,3.)*.48+wire*strand*pulse*.68);
      color*=.72+.35*z;
      vec3 whiteBase=mix(vec3(.70,.84,.97),vec3(.98,1.,1.),.38+.55*light);
      vec3 daylight=mix(whiteBase,tint,clamp(.10+emissive*.95+rim*.32,0.,1.));
      outColor=vec4(mix(color,daylight,paper),1.);
    }`;

  function mesh(segments, sides, particles) {
    const data = [], index = [];
    const frames = u => [0,1,2].flatMap(kind=>{
      const f = geom.frame(kind,u*geom.TAU);
      return [...f.point,f.radius,...f.axis,...f.other];
    });
    for(let i=0;i<=segments;i++){
      const u=i/segments, basis=frames(u);
      for(let j=0;j<=sides;j++){
        data.push(u,j/sides,0,0,...basis);
        if(i<segments && j<sides) {
          const k=i*(sides+1)+j, b=k+sides+1;
          index.push(k,b,k+1,k+1,b,b+1);
        }
      }
    }
    let seed=24173;
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const first=(segments+1)*(sides+1);
    for(let i=0;i<particles;i++){
      const u=rand();
      data.push(u,rand(),1+Math.pow(rand(),1.85)*158,rand(),...frames(u));
    }
    return {data:new Float32Array(data),index:new Uint16Array(index),first,particles};
  }

  function webglRenderer(gl) {
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc=name=>gl.getUniformLocation(program,name);
    const [weights,rotation,time,scale,pointScale,paper]=
      ['weights','rotation','time','scale','pointScale','paper'].map(loc);
    const m=mesh(288,52,1900);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,m.data,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.index,gl.STATIC_DRAW);
    let offset=0;
    [4,4,3,3,4,3,3,4,3,3].forEach((n,i)=>{
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,n,gl.FLOAT,false,34*4,offset*4);
      offset+=n;
    });
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0,0,0,0);
    return function draw(state) {
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3fv(weights,state.mix);
      gl.uniform3fv(rotation,state.angles);
      gl.uniform1f(time,state.t);
      gl.uniform1f(paper,state.light?1:0);
      gl.uniform1f(scale,state.zoom);
      gl.uniform1f(pointScale,gl.drawingBufferWidth/750);
      gl.drawElements(gl.TRIANGLES,m.index.length,gl.UNSIGNED_SHORT,0);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.drawArrays(gl.POINTS,m.first,m.particles);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    };
  }

  function canvasRenderer(canvas) {
    const ctx=canvas.getContext('2d');
    return function draw(state) {
      const k=state.mix.indexOf(Math.max(...state.mix));
      const s=canvas.width/750*state.zoom;
      ctx.setTransform(s,0,0,s,canvas.width/2,canvas.height/2);
      ctx.clearRect(-500,-400,1000,800);
      const grad=ctx.createLinearGradient(-260,-110,250,150);
      grad.addColorStop(0,state.light?'#008880':'#68ffda');
      grad.addColorStop(.5,state.light?'#0568b0':'#56d5ff');
      grad.addColorStop(1,state.light?'#294fc9':'#527fff');
      ctx.lineJoin='round';
      ctx.lineWidth=1.38;
      ctx.strokeStyle=grad;
      ctx.fillStyle=state.light?'#d7edf8b8':'#07193199';
      for(const row of geom.rings(k,...state.angles,state.t,146)) {
        ctx.beginPath();
        row.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    };
  }

  function mount(host) {
    let canvas=host.querySelector('canvas');
    const controls=document.querySelector('.scene-controls');
    const caption=controls.querySelector('[data-caption]');
    const counter=controls.querySelector('[data-count]');
    const names=caption.dataset.names.split('|');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const pause=controls.querySelector('[data-pause]');
    const state={mix:[1,0,0],angles:[0,0,-.16],t:0,zoom:1,light:false};
    let draw, gpu=false, lost=false;
    let visible=true, running=!reduce.matches, kind=0, raf=0, last=0;
    let yaw=0, pitch=0, drag=null, mx=0, my=0, px=0, py=0;
    let from=[1,0,0], changeAt=-2000, animating=false, settling=false;
    let gl=null;
    try {
      gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
      if(gl)draw=webglRenderer(gl);
    } catch {
      // A context can exist even if the driver rejects shader compilation.
      // A fresh canvas allows 2D rendering without reusing that context.
      const replacement=canvas.cloneNode(false);
      canvas.replaceWith(replacement);
      canvas=replacement;
      gl=null;
    }

    function initialize() {
      gpu=!!gl;
      if(!gpu)draw=canvasRenderer(canvas);
      host.dataset.renderer=gpu?'webgl':'canvas';
      resize();
      host.classList.add('ready');
    }
    function request() {
      if(visible && !document.hidden && !lost && !raf) raf=requestAnimationFrame(tick);
    }
    function resize() {
      const w=Math.min(1830, Math.round(canvas.getBoundingClientRect().width*Math.min(devicePixelRatio||1,2)));
      if(w>0 && canvas.width!==w) {
        canvas.width=w;
        canvas.height=Math.round(w*588/750);
      }
      request();
    }
    function tick(now) {
      raf=0;
      if(!visible || document.hidden || lost) return;
      const delta=Math.max(0,now-last);
      if(!gpu && last && delta<32 && running && !drag) {request();return;}
      const dt=last?Math.min(.06,delta*.001):0;
      last=now;
      if(running) state.t+=dt;
      const ease=1-Math.exp(-dt*6.8);
      px+=(mx-px)*ease; py+=(my-py)*ease;
      settling=Math.abs(mx-px)+Math.abs(my-py)>.0005;
      const t=state.t;
      if(animating){
        const p=Math.min(1,(now-changeAt)/980);
        const weight=p*p*p*(10-15*p+6*p*p);
        state.mix=from.map((v,i)=>v*(1-weight)+(kind===i?weight:0));
        animating=p<1;
      }
      state.angles=[
        yaw+.18*Math.sin(t*.42)+px*.32,
        pitch+.115*Math.sin(t*.54+.28)+py*.27,
        -.176+.066*Math.sin(t*.39)+state.mix[1]*.32
      ];
      state.zoom=1-.085*state.mix[1]-.035*state.mix[2]-.12*Math.abs(Math.sin(pitch));
      state.light=document.documentElement.dataset.theme==='light';
      draw(state);
      if(running || animating || settling) request();
    }
    function change(step) {
      kind=(kind+step+names.length)%names.length;
      from=state.mix.slice();
      changeAt=performance.now();
      animating=!reduce.matches && running && gpu;
      if(!animating) state.mix=from.map((_,i)=>Number(i===kind));
      counter.textContent=String(kind+1).padStart(2,'0');
      caption.textContent=names[kind];
      request();
    }
    function syncPlay(){
      pause.setAttribute('aria-label',running?pause.dataset.stop:pause.dataset.start);
      pause.title=pause.getAttribute('aria-label');
      pause.classList.toggle('stopped',!running);
      document.documentElement.classList.toggle('motion-off',!running);
      if(!running) {
        if(animating) state.mix=state.mix.map((_,i)=>Number(i===kind));
        animating=false;
        mx=px;my=py;
      }
      last=0;
      request();
    }
    pause.addEventListener('click',()=>{running=!running;syncPlay();});
    reduce.addEventListener('change',()=>{running=!reduce.matches;syncPlay();});
    controls.querySelector('[data-prev]').addEventListener('click',()=>change(-1));
    controls.querySelector('[data-next]').addEventListener('click',()=>change(1));
    canvas.addEventListener('keydown',e=>{
      const keys={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1],Home:[0,0]};
      if(!Object.hasOwn(keys,e.key))return;
      e.preventDefault();
      if(e.key==='Home') { yaw=pitch=0; }
      else {yaw+=keys[e.key][0]*.22;pitch+=keys[e.key][1]*.22;}
      request();
    });
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0 || !e.isPrimary)return;
      drag={x:e.clientX,y:e.clientY,yaw,pitch};
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add('dragging');
    });
    canvas.addEventListener('pointermove',e=>{
      if(!e.isPrimary)return;
      const rect=canvas.getBoundingClientRect();
      if(drag){
        yaw=drag.yaw+(e.clientX-drag.x)*4.5/rect.width;
        pitch=drag.pitch-(e.clientY-drag.y)*4.5/rect.width;
      }else if(running && !reduce.matches && e.pointerType==='mouse'){
        mx=(e.clientX-rect.left)/rect.width-.5;
        my=(e.clientY-rect.top)/rect.height-.5;
      }
      request();
    });
    canvas.addEventListener('lostpointercapture',()=>{drag=null;canvas.classList.remove('dragging');});
    canvas.addEventListener('pointerleave',()=>{if(running) {mx=my=0;request();}});
    canvas.addEventListener('dblclick',()=>{yaw=pitch=0;request();});
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();lost=true;host.classList.remove('ready');controls.hidden=true;
    });
    canvas.addEventListener('webglcontextrestored',()=>{
      draw=webglRenderer(gl);lost=false;initialize();controls.hidden=false;
    });
    document.addEventListener('visibilitychange',()=>{last=0;request();});
    window.addEventListener('themechange',request);
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;request();}).observe(host);
    initialize();
    syncPlay();
    controls.hidden=false;
  }
  const host=document.querySelector('.signal');
  if(host && geom) mount(host);
})();
