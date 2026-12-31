// Two interpretations of the same synthetic observations. Horizontal position encodes time.
export function identityDemo(l) {
  const names=[l('Cross paths','擦肩而过'),l('Turn back','各自折返')];
  const explanations=[
    l('A reappears below B. Both insects kept going in their original directions.','两只虫都沿原方向走。再出现时，A 在 B 下方。'),
    l('Now A is above B. The detections stay in the same places. What changes is which insect we assign to each point.','两只虫各自掉头，A 又回到了 B 上方。检测点的位置没变，变的是每个点对应哪只虫。')
  ];
  const sides=[l('Before','遮挡前'),l('Behind a leaf','叶片后'),l('After','遮挡后')];
  const tracks=[
    // x increases with time. Each point keeps its coordinate under both hypotheses.
    {id:'A',color:'var(--accent)',start:83,edge:132},
    {id:'B',color:'var(--warning)',start:247,edge:198}
  ];
  function samples({start,edge},right){
    return [0,.25,.5,.75,1].map(u=>{
      const x=60+u*156,y=start+(edge-start)*u;
      return `<circle cx="${right?640-x:x}" cy="${y}" r="6" fill="var(--panel)" stroke="currentColor" stroke-width="3.5"/>`;
    }).join('');
  }
  function connect(turn){
    return tracks.map((t,i)=>{
      const end=turn?t:tracks[1-i];
      const delta=(t.edge-t.start)*.48;
      return `<g style="color:${t.color}">
        <path d="M216 ${t.edge} C289 ${t.edge+delta} 351 ${end.edge+(turn?delta:-delta)} 424 ${end.edge}" stroke="currentColor" fill="none" stroke-width="4" stroke-dasharray="9 8"/>
        <path d="M424 ${end.edge} L580 ${end.start}" stroke="currentColor" stroke-width="3"/>
        ${samples(end,true)}<text x="611" y="${end.start+9}" fill="currentColor" class="target-id">${t.id}</text>
      </g>`;
    }).join('');
  }
  return `<div data-display="identity" hidden>
    <svg class="encounter" viewBox="0 0 640 328" aria-label="${l('Time runs from left to right. Two tracks converge, disappear behind a leaf and separate. Dashed lines show possible paths.','时间从左向右。两条轨迹逐渐靠近，在叶片后消失，再从两侧出现。虚线表示可能的走法。')}" role="img">
      <rect x="216" y="4" width="208" height="271" rx="16" fill="var(--subtle)"/>
      ${sides.map((s,i)=>`<text x="${[110,320,530][i]}" y="42">${s}</text>`).join('')}
      <path d="M216 56V271M424 56V271M30 165H610" stroke="var(--dim)" stroke-width="1.5" opacity=".44" stroke-dasharray="4 7"/>
      <g stroke="var(--accent)" opacity=".16" stroke-width="3">
        <path d="M256 245Q233 105 378 73Q406 218 256 245" fill="var(--accent)" fill-opacity=".4"/>
        <path d="M244 262Q293 187 378 73M283 205L281 156M283 205L340 194M327 144L327 106M327 144L370 131" fill="none"/>
      </g>
      ${tracks.map(t=>`<g style="color:${t.color}"><text x="28" y="${t.start+9}" fill="currentColor" class="target-id">${t.id}</text>
        <path d="M60 ${t.start}L216 ${t.edge}" stroke="currentColor" stroke-width="3"/>${samples(t,false)}</g>`).join('')}
      <g data-route="0">${connect(false)}</g><g data-route="1" hidden>${connect(true)}</g>
      <path d="M34 301H264M376 301H602l-10-8m10 8-10 8" fill="none" stroke="var(--dim)" stroke-width="2"/>
      <text x="320" y="309">${l('Time','时间')}</text>
    </svg>
    <div class="choices route-picker" role="group" aria-label="${l('Path during occlusion','遮挡期间的走法')}">
      ${names.map((s,i)=>`<button type="button" data-path="${i}" aria-pressed="${!i}">${s}</button>`).join('')}
    </div>
    <div class="route-description" aria-live="polite">${explanations.map((s,i)=>`<p data-explanation="${i}"${i?' hidden':''}>${s}</p>`).join('')}</div>
    <p class="caption">${l('Simulated tracks. Solid lines join detections. Dashed lines show a possible path behind the leaf.','轨迹模拟。实线连接观测点，虚线是对叶片背后那段轨迹的推测。')}</p>
  </div>`;
}
