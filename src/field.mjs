// Small teaching map for the portfolio. Compute the three paths at build time.
// Cells are row-major. A move goes to a horizontal or vertical neighbor.
const width=17, height=11;
const cell=(x,y)=>y*width+x;
const col=id=>id%width;
const row=id=>Math.floor(id/width);
const start=cell(1,5), goal=cell(15,5);
const plants=[];
for(const y of [2,4,6,8]){
  for(let x=2;x<15;x++)if(x!==5&&x!==11)plants.push(cell(x,y));
}

export function fieldRoute(blockedRows){
  const barriers=blockedRows.map(y=>cell(8,y));
  const occupied=new Set([...plants,...barriers]);
  const distance=id=>Math.abs(col(id)-col(goal))+Math.abs(row(id)-row(goal));
  const parent=new Map(),cost=new Map([[start,0]]),open=new Set([start]);
  const score=id=>cost.get(id)+distance(id);
  while(open.size){
    let here;
    for(const id of open){
      if(here===undefined||score(id)<score(here)||
        (score(id)===score(here)&&distance(id)<distance(here)))here=id;
    }
    if(here===goal){
      const route=[];
      for(let id=goal;id!==undefined;id=parent.get(id))route.push(id);
      return {width,height,start,goal,plants,barriers,route:route.reverse()};
    }
    open.delete(here);
    const x=col(here),y=row(here);
    for(const [nx,ny] of [[x+1,y],[x,y-1],[x,y+1],[x-1,y]]){
      if(nx<0||nx>=width||ny<0||ny>=height)continue;
      const next=cell(nx,ny),steps=cost.get(here)+1;
      if(occupied.has(next)||steps>=(cost.get(next)??Infinity))continue;
      parent.set(next,here);
      cost.set(next,steps);
      open.add(next);
    }
  }
  throw new Error('No path on the inspection map');
}

export function fieldDemo(l){
  const states=[[],[5],[5,3,7]].map(fieldRoute);
  const labels=[l('Clear','畅通'),l('1 blocked','挡住一条'),l('3 blocked','挡住三条')];
  const scale=36;
  const pos=id=>[32+col(id)*scale,8+row(id)*scale];
  const points=route=>route.map(id=>pos(id).join(',')).join(' ');
  const stamp=(id,shape)=>`<g transform="translate(${pos(id).join(' ')})">${shape}</g>`;
  const leaf=`<path d="M-12-8Q-1-8 0 2Q1-8 12-8Q11 3 2 4H-2Q-11 3-12-8" fill="currentColor"/><path d="M0 1v9" stroke="currentColor" stroke-width="2.6"/>`;
  const block=`<rect x="-13" y="-13" width="26" height="26" rx="5" fill="var(--panel)" stroke="currentColor" stroke-width="2.5"/><path d="M-6-6 6 6M6-6-6 6" stroke="currentColor" stroke-width="3"/>`;
  return `<div data-display="field" hidden>
    <svg class="field-map" viewBox="0 0 640 378" role="img" aria-label="${l('A simulated robot drives between rows of soybeans from the blue start to the ring. Crosses mark blocked lanes.','大豆行间导航仿真。机器人从左侧蓝色起点出发，绕过带叉的障碍，到达右侧圆环。')}">
      <defs><pattern id="field-grid" width="36" height="36" x="14" y="26" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" stroke="var(--line)" stroke-width="1.7" fill="none"/></pattern></defs>
      <rect x="14" y="26" width="612" height="324" rx="14" fill="url(#field-grid)" stroke="var(--line)"/>
      <g class="plants">${plants.map(id=>stamp(id,leaf)).join('')}</g>
      ${states.map(({barriers,route},i)=>`<g data-lanes="${i}"${i===1?'':' hidden'}>
        ${i?`<polyline points="${points(states[0].route)}" stroke="var(--dim)" stroke-dasharray="5 8" opacity=".75" stroke-width="2.4" fill="none"/>`:''}
        <polyline class="field-track" points="${points(route)}" stroke="var(--blue)" fill="none" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${route.slice(1,-1).map(id=>stamp(id,'<circle r="4" fill="var(--blue)"/>')).join('')}
        <g color="var(--warning)">${barriers.map(id=>stamp(id,block)).join('')}</g>
      </g>`).join('')}
      ${stamp(start,'<rect x="-14" y="-12" width="28" height="24" rx="6" fill="var(--blue)"/><path d="M-4-6 6 0-4 6" stroke="var(--bg)" fill="none" stroke-width="3.5"/>')}
      ${stamp(goal,'<circle r="14" stroke="var(--accent)" stroke-width="4" fill="var(--bg)"/><circle r="6" fill="var(--accent)"/>')}
      <g fill="var(--text)" font-size="23" text-anchor="middle">
        <text x="60" y="248">${l('Start','起点')}</text><text x="580" y="248">${l('Goal','终点')}</text>
      </g>
    </svg>
    <div class="choices lane-picker" role="group" aria-label="${l('Block lanes','调整障碍物')}">
      ${labels.map((label,i)=>`<button type="button" data-block="${i}" aria-pressed="${i===1}">${label}</button>`).join('')}
    </div>
    <div class="route-description" aria-live="polite">
      ${states.map(({route},i)=>{
        const n=route.length-1, extra=n-states[0].route.length+1;
        const explanation=extra?l(`The detour adds ${extra} steps.`,`绕开障碍，比直走多走 ${extra} 格。`):l('The middle lane is open.', '中间这条路可以直走。');
        return `<p data-travel="${i}"${i===1?'':' hidden'}><strong>${l(`${n} steps`,`共 ${n} 格`)}</strong>　${explanation}</p>`;
      }).join('')}
    </div>
    <p class="caption">${l('A* on a sample map. Each step moves one square up, down, left or right. Block a lane to compare the new route with the dashed original.','这是一个 A* 寻路示例。机器人每次可以上下左右走一格。挡住通道后，看看新路线和原来的虚线有多大差别。')}</p>
  </div>`;
}
