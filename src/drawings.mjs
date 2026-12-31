// Original vector illustrations, one palette per project. Coordinates use
// the same 600 × 242 view box so artwork remains aligned across the grid.
const f=n=>Number(n.toFixed(2));
const line=(d,stroke,width=1,attr='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${attr}/>`;
const circle=(x,y,r,fill,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`;
const txt=(x,y,label,size=12,fill='#c0edff',attr='')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="middle" ${attr}>${label}</text>`;
function star(x,y,color,id) {
  return circle(x,y,11,color,`filter="url(#${id}-blur)"`)+circle(x,y,3.1,'white')+circle(x,y,6,'none',`stroke="${color}" stroke-opacity=".65"`);
}
function shell(id,a,b,content){
  let dots='';
  for(let i=0;i<88;i++){
    const x=(i*197+Math.sin(i*41)*151+600)%600, y=(i*43+Math.sin(i*15)*91+242)%242;
    dots+=circle(f(x),f(y),f(.45+.56*(i%4)/3),i%3?a:b,`opacity="${f(.15+.45*(i%7)/6)}"`);
  }
  return `<svg class="illustration" aria-hidden="true" viewBox="0 0 600 242" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="${id}-edge" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <linearGradient id="${id}-panel" x2=".8" y2="1"><stop stop-color="${a}" stop-opacity=".3"/><stop offset=".7" stop-color="${b}" stop-opacity=".07"/><stop offset="1" stop-color="${b}" stop-opacity=".33"/></linearGradient>
      <radialGradient id="${id}-haze"><stop stop-color="${a}" stop-opacity=".18"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>
      <filter id="${id}-blur" x="-400%" y="-400%" width="900%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>
      <pattern id="${id}-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 0H24V24" stroke="${a}" opacity=".085" stroke-width="1"/></pattern>
    </defs>
    <rect width="600" height="242" fill="url(#${id}-grid)"/>
    <ellipse cx="301" cy="122" rx="272" ry="173" fill="url(#${id}-haze)"/>
    ${dots}<g stroke-linecap="round" stroke-linejoin="round">${content}</g>
  </svg>`;
}
function documents(){
  const plate=(x,y,w,h,angle,content)=>`<g transform="translate(${x} ${y}) skewY(${angle})">
    <rect x="-12" y="9" width="${w}" height="${h}" rx="9" fill="#103971" fill-opacity=".35" stroke="#4989ff" stroke-opacity=".48"/>
    <rect x="-5" y="4" width="${w}" height="${h}" rx="9" fill="#162f56" stroke="#497fe0" stroke-opacity=".65"/>
    <rect width="${w}" height="${h}" rx="9" fill="#0a1c3c"/>
    <rect width="${w}" height="${h}" rx="9" fill="url(#doc-panel)" stroke="url(#doc-edge)" stroke-width="1.4"/>
    ${content}</g>`;
  return shell('doc','#68cfff','#4877ff',`
    <g opacity=".55">${line('M40 128H138M464 130H563M67 181h33l22-20h41M459 100h19l31-24h30','#5990e5',1)}
    ${circle(67,181,2,'#9fe8ff')}${circle(539,76,2,'#9fe8ff')}</g>
    ${plate(124,64,120,144,-10,`
      ${txt(28,36,'#',25,'#99f8ff')}
      ${line('M50 24h46M51 34h29M19 57h70M19 84h54M19 111h16M45 111h41','#7bb4ff',3.1)}
      ${line('M19 70h46M74 70h27M19 98h77M19 124h44','#4988da',3.1)}
    `)}
    ${plate(363,42,121,147,10,`
      ${line('M18 19h44','#9af0ff',4)}
      ${line('M18 31h84M18 40h61','#73acfa',2)}
      ${txt(59,77,'∫ x² dx',24,'#b9f5ff','font-family="Georgia, serif" font-style="italic"')}
      <rect x="18" y="94" width="84" height="36" rx="3" stroke="#80b3ff"/>
      ${line('M18 106h84m-84 12h84M43 94v36M75 94v36','#80b3ff')}
    `)}
    ${Array.from({length:12},(_,i)=>line(`M239 ${80+i*7}C283 ${85+i*7} 315 ${155-i*7} 356 ${159-i*7}`,'url(#doc-edge)',1,'opacity=".62"')).join('')}
    ${line('M245 118h103','#b4efff',2,'class="trace" stroke-dasharray="3 13"')}
    ${star(299,118,'#37bcff','doc')}`);
}
function graph() {
  const points=[[106,138],[479,97],[289,68],[222,176],[384,170],[385,45],[190,68]];
  const edges=[[0,3],[0,6],[1,5],[1,4],[2,3],[2,4],[3,4],[2,5],[2,6],[3,6],[4,5]];
  const path=(i,j)=>'M'+points[i].join(' ')+'L'+points[j].join(' ');
  return shell('route','#40ffd6','#128d9b',`
    ${edges.map(([i,j])=>line(path(i,j),'#287782',1.4,'stroke-dasharray="3 5"')).join('')}
    ${line('M106 138Q302 238 479 97','#449ea8',1.5)}
    ${line('M106 138L289 68 479 97','#34eac8',3.5,'filter="url(#route-blur)"')}
    ${line('M106 138L289 68 479 97','#5bf4cc',2.4)}
    ${line('M106 138L289 68 479 97','white',2.6,'class="trace" stroke-dasharray="14 80"')}
    ${points.map(([x,y],i)=>`
      ${i<=2?circle(x,y,24,'#5bffdc','opacity=".15"')+circle(x,y,29,'none','stroke="#61fcd3" opacity=".22"'):''}
      ${circle(x,y,i<=2?18:13,i<=2?'#0e3c44':'#0d2332',`stroke="${i<=2?'#6dffdf':'#418897'}" stroke-width="1.6"`)}
      ${txt(x,y+5,i,i<=2?15:12,i<=2?'#cdfff4':'#81bbc3')}`).join('')}
    ${txt(199,119,'1',13,'#aaffea')}${txt(385,104,'2',13,'#aaffea')}${txt(301,201,'9',13,'#8bd3d5')}
    ${star(337,75.5,'#2bfdc1','route')}`);
}
function surface() {
  const pos=(i,j)=>{
    const x=i/36, y=j/28;
    const z=58*Math.sin(6.7*x-4.3*y+.46)*Math.sin(2.6*y+1.3*x)+16*Math.sin(11*x+4*y);
    return [f(55+x*366+y*125),f(100+x*73-y*49-z*.93)];
  };
  const row=(j)=>Array.from({length:37},(_,i)=>pos(i,j).join(' ')).join('L');
  const col=(i)=>Array.from({length:29},(_,j)=>pos(i,j).join(' ')).join('L');
  const highlight='M'+row(10);
  return shell('quant','#b090ff','#4572ff',`
    ${Array.from({length:29},(_,j)=>line('M'+row(j),'url(#quant-edge)',j%4===0?1.5:.85,`opacity="${.44+(28-j)*.016}"`)).join('')}
    ${Array.from({length:37},(_,i)=>line('M'+col(i),'#8b88ff',.75,'opacity=".58"')).join('')}
    ${line(highlight,'#b553ff',5,'filter="url(#quant-blur)"')}
    ${line(highlight,'#d6bfff',2)}
    ${line(highlight,'white',2.4,'class="trace" stroke-dasharray="7 110"')}
    ${[4,15,28].map(i=>star(...pos(i,10),'#a785ff','quant')).join('')}`);
}
function memory(){
  const orbits=Array.from({length:9},(_,i)=>`<ellipse cx="300" cy="122" rx="${170-3*i}" ry="${50+i*2}" transform="rotate(${-23+i*5.8} 300 122)" stroke="url(#recall-edge)" stroke-width="${i===4?1.5:.85}" opacity="${i===4?.8:.45}"/>`).join('');
  const points=Array.from({length:24},(_,i)=>{
    const a=i*1.83, b=.45*Math.sin(i);
    const x=300+165*Math.cos(a)*Math.cos(b)-61*Math.sin(a)*Math.sin(b);
    const y=122+165*Math.cos(a)*Math.sin(b)+61*Math.sin(a)*Math.cos(b);
    return circle(f(x),f(y),1+i%4*.43,'#ffcfa3');
  }).join('');
  return shell('recall','#ffd080','#f8716a',`
    ${orbits}${points}
    <g transform="rotate(-10 300 121)">
      ${[20,10,0].map((d,i)=>`<rect x="${252+d}" y="${54+d*.55}" width="94" height="124" rx="11" fill="#2a1d27" stroke="#f19a74" opacity="${.5+i*.25}"/>`).join('')}
      <rect x="252" y="54" width="94" height="124" rx="11" fill="url(#recall-panel)" stroke="url(#recall-edge)" stroke-width="1.5"/>
      ${line('M282 143h34M273 155h52','#e9a379',2.5)}
      <path d="m299 75 6 19 18 6-18 6-6 19-6-19-18-6 18-6Z" fill="#ffba73" opacity=".26" stroke="#ffc182"/>
      ${star(299,100,'#ffac47','recall')}
    </g>
    ${line('M150 176C235 205 424 153 460 82','#ffcb82',1.4,'stroke-dasharray="3 7" class="trace"')}
    ${star(393,142,'#ff854a','recall')}
    ${star(153,129,'#ffa668','recall')}`);
}
function jump(l){
  const sky='#85caff',mint='#6fe6c3',gold='#ffc37c';
  const t=i=>[100+i*16,48+.0046*(i*16-184)**2];
  const poly=(a,b)=>'M'+Array.from({length:b-a+1},(_,i)=>t(i+a).map(f).join(' ')).join('L');
  const [x,y]=t(19);
  return shell('pest',sky,mint,`
    ${line('M69 62V43H88 M510 43H529V62 M529 181V200H510 M88 200H69V181',sky,1.4,'opacity=".58"')}
    ${line('M91 199H503',mint,1.2,'opacity=".33" stroke-dasharray="3 5"')}
    ${line(poly(0,19),sky,2.6)}
    ${Array.from({length:19},(_,i)=>circle(...t(i).map(f),i%3===0?3:1.7,sky)).join('')}
    ${line(poly(19,23),gold,2.5,'class="trace" stroke-dasharray="6 6"')}
    ${[20,21,23].map((i,j)=>circle(...t(i).map(f),3.4+j,gold)).join('')}
    ${line('M'+x+' 31V211 M90 '+f(y)+'H516',mint,1,'stroke-dasharray="4 6" opacity=".4"')}
    <g transform="translate(${x} ${f(y)})">
      <circle r="26" fill="url(#pest-panel)" stroke="${mint}" stroke-opacity=".4"/>
      ${line('M-13-21H-21V-13 M13-21H21V-13 M-21 13V21H-13 M21 13V21H13',mint,2.4)}
      ${star(0,0,mint,'pest')}
    </g>
    ${[50,100,250].map((ms,i)=>{
      const center=203+i*70,w=[14,26,45][i];
      return txt(center,139,ms+(i===2?l(' ms',' 毫秒'):''),15,'#e5f8ff')+line('M'+(center-w/2)+' 154h'+w,gold,2.5);
    }).join('')}`);
}

export const drawings={pestmotion:jump,cleantext:documents,codetrail:graph,alpha:surface,recallforge:memory};
