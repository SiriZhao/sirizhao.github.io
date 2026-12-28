import {readFileSync} from 'node:fs';
import {icon} from './icons.mjs';
const study=JSON.parse(readFileSync(new URL('study.json',import.meta.url)));

const choice=(value,label,active=false)=>
  `<button type="button" data-option="${value}" aria-pressed="${active}">${label}</button>`;
function engine(l) {
  const chains=[
    ['Tauri 2','JSON Lines','Python','Rust'],
    ['React','Web Worker','WASM','Rust']
  ];
  return `<div class="demo" data-demo="pipeline">
    <h4>${l('Follow a table through the parser','跟随一张表格走完解析过程')}</h4>
    <div class="choices">${choice(0,l('Desktop','桌面端'),true)}${choice(1,l('Browser','浏览器'))}</div>
    ${chains.map((chain,i)=>`<div data-result="${i}"${i?' hidden':''}>
      <div class="pipeline">${chain.map(n=>`<code>${n}</code>`).join(icon('right',15))}</div>
      <p>${i?l('A worker calls a WASM build of the Rust parser while the editor stays responsive.','工作线程调用 Rust 解析器的 WASM 构建版本，编辑器可以继续响应输入。'):
       l('The desktop host sends a job to the Python process, which calls a native Rust library.','桌面宿主把任务发给 Python 进程，后者调用原生 Rust 库。')}</p></div>`).join('')}
  </div>`;
}
function trace(l) {
  const paths=[[57,92],[383,92],[220,27]];
  return `<div class="demo" data-demo="trace">
    <h4>${l('Trace Dijkstra’s algorithm','单步查看 Dijkstra 算法')}</h4>
    <svg class="trace-map" viewBox="0 0 440 132" aria-hidden="true">
      <path d="M57 92H383" class="edge direct"/>
      <path d="M57 92 220 27 383 92" class="edge via"/>
      ${paths.map(([x,y],n)=>`<circle cx="${x}" cy="${y}" r="18"/><text x="${x}" y="${y+5}">${n}</text>`).join('')}
      <text x="220" y="117">9</text><text x="129" y="46">1</text><text x="313" y="46">2</text>
    </svg>
    <div class="trace-readout"><code data-result-code>dist[1] = ∞</code><span data-step-label>1 / 3</span></div>
    <input type="range" min="0" max="2" step="1" value="0" aria-label="${l('Algorithm step','算法步骤')}">
    <div class="step-row">${[l('Start at node 0. We’ll look for a path to node 1.','从节点 0 出发。试着找出到节点 1 的最短路。'),l('The direct route costs 9. It costs 1 to reach node 2, so we visit it next.','直达节点 1 的代价是 9。到节点 2 只需要 1，下一步先访问它。'),l('Going via node 2 costs 1 + 2 = 3. Update the distance to node 1 and remember the new path.','经节点 2 到达的代价是 1 + 2 = 3。更新节点 1 的距离，并记录新的路径。')].map((p,i)=>`<p data-result="${i}"${i?' hidden':''}>${p}</p>`).join('')}
      <button class="plain bordered" type="button" data-step aria-label="${l('Next step or restart','下一步或重新开始')}">${icon('right',17)}</button>
    </div>
  </div>`;
}
function experiments(l) {
  const counts=[study.lowerTurnover,study.higherCagr,
    [...study.higherCagr].filter((_,i)=>study.pricedExits[i]==='1').join('')];
  const notes=[
    l('Keeping stocks a few places below the cutoff reduced turnover in all 60 comparisons. The median reduction was 34.61%.','持仓跌出入选线几名时再多留一阵，60 组对照的换手率都下降了，降幅中位数为 34.61%。'),
    l('Annualized net returns increased in 42 of the 60 paired runs.','60 对比较中有 42 对的年化净收益提高。'),
    l('In the 48 pairs with prices for every exit, 34 showed higher annualized net returns.','有 48 组对照能查到每一笔卖出的价格，其中 34 组的年化净收益有所提高。')
  ];
  return `<div class="demo" data-demo="study">
    <h4>${l('Earlier study · What if we wait to sell?','早期实验 · 跌出排名后，晚一点卖会怎样？')}</h4>
    <div class="choices">${choice(0,l('Lower turnover','换手下降'),true)}${choice(1,l('Higher returns','收益提高'))}${choice(2,l('Known exit prices','卖价完整的样本'))}</div>
    ${counts.map((bits,i)=>`<div data-result="${i}"${i?' hidden':''}>
      <div class="stats"><div class="stat-pips" aria-hidden="true">${[...bits].map(v=>`<i class="bit-${v}"></i>`).join('')}</div>
      <strong>${bits.replaceAll('0','').length} / ${bits.length}</strong></div>
      <p>${notes[i]}</p></div>`).join('')}
    <p class="fine">${l('Each square compares two runs from the v0.6.0 study. They differ in how far a stock can fall in the rankings before it’s sold.','每格对应 v0.6.0 研究中的一组对照，两次回测的区别在于持仓排名跌到第几名时卖出。')}</p>
  </div>`;
}
function recall(l) {
  return `<div class="demo" data-demo="quiz">
    <h4>${l('Try an original recall question','试一道原创回忆题')}</h4>
    <p>${l('What does the last line print in JavaScript?','这段 JavaScript 的最后一行会输出什么？')}</p>
    <pre><code><b>const</b> score = 0;
console.log(score ?? 5);</code></pre>
    <div class="choices">${choice(0,'0')}${choice(1,'5')}${choice(2,'undefined')}</div>
    <div class="feedback" aria-live="polite">${[
      l('Correct. The ?? operator keeps zero. It uses the fallback for null or undefined.','答对了。?? 保留零值，只在左侧为 null 或 undefined 时使用默认值。'),
      l('That would be true for score || 5. Check which two values trigger ?? and try again.','如果写成 score || 5，才会得到 5。想想哪两种值会触发 ??，再试一次。'),
      l('The variable has already been assigned a numeric value. Look again at the first line.','变量已经被赋予一个数值。再看一下第一行。')
    ].map((p,i)=>`<p data-result="${i}" hidden>${p}</p>`).join('')}</div>
    <p class="fine">${l('Local example with preset feedback. No model calls or saved responses.','本地示例使用预设反馈，不调用模型，也不保存作答。')}</p>
  </div>`;
}
export const demos={cleantext:engine,codetrail:trace,alpha:experiments,recallforge:recall};
