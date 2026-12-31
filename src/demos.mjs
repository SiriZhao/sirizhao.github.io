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
    <h4>${l('How does the same table get to Word?','同一张表格，怎么转到 Word 里？')}</h4>
    <div class="choices">${choice(0,l('Desktop','桌面端'),true)}${choice(1,l('Browser','浏览器'))}</div>
    ${chains.map((chain,i)=>`<div data-result="${i}"${i?' hidden':''}>
      <div class="pipeline">${chain.map(n=>`<code>${n}</code>`).join(icon('right',15))}</div>
      <p>${i?l('A Web Worker runs the Rust parser as WebAssembly. You can keep typing while it processes the table.','浏览器把解析工作交给 Web Worker，运行编译成 WebAssembly 的 Rust 代码。这时你还可以继续编辑。'):
       l('The desktop app hands the table to a Python process, which calls the Rust parser.','桌面应用把表格交给 Python 进程，再由它调用 Rust 解析器。')}</p></div>`).join('')}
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
    l('Allowing a small drop in rank before selling reduced turnover in all 60 comparisons. The median drop in turnover was 34.61%.','持仓跌出入选名单后，给它留几名缓冲再卖。60 组对照里，换手率都降了，降幅的中位数是 34.61%。'),
    l('Annualized net returns rose in 42 of the 60 comparisons.','60 组对照里，有 42 组的年化净收益率提高了。'),
    l('Of the 48 pairs with a price for every sale, 34 saw higher annualized net returns.','有 48 组对照能查到每笔卖出的价格，其中 34 组的年化净收益率提高了。')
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
    <h4>${l('Can you predict the output?','先猜猜运行结果')}</h4>
    <p>${l('What does the last line print in JavaScript?','这段 JavaScript 的最后一行会输出什么？')}</p>
    <pre><code><b>const</b> score = 0;
console.log(score ?? 5);</code></pre>
    <div class="choices">${choice(0,'0')}${choice(1,'5')}${choice(2,'undefined')}</div>
    <div class="feedback" aria-live="polite">${[
      l('Correct. The ?? operator keeps zero. It uses the fallback for null or undefined.','答对了。?? 保留零值，只在左侧为 null 或 undefined 时使用默认值。'),
      l('That would be true for score || 5. Check which two values trigger ?? and try again.','如果写成 score || 5，才会得到 5。想想哪两种值会触发 ??，再试一次。'),
      l('The variable has already been assigned a numeric value. Look again at the first line.','变量已经被赋予一个数值。再看一下第一行。')
    ].map((p,i)=>`<p data-result="${i}" hidden>${p}</p>`).join('')}</div>
    <p class="fine">${l('Try a different answer to compare how ?? and || handle zero.','换一个答案试试，看看 ?? 和 || 遇到 0 时有什么区别。')}</p>
  </div>`;
}
export const demos={cleantext:engine,codetrail:trace,alpha:experiments,recallforge:recall};
