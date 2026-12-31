import {readFileSync} from 'node:fs';
import {icon,mark} from './icons.mjs';
import {drawings} from './drawings.mjs';
import {demos} from './demos.mjs';
import {github,projects,toolkit} from './profile.mjs';
import {identityDemo} from './identity.mjs';
import {openSource} from './contributions.mjs';

const activity=JSON.parse(readFileSync(new URL('activity.json',import.meta.url)));
const external=(href,text,cls='text-link')=>`<a class="${cls}" href="${href}" target="_blank" rel="noopener">${text}${icon('external',17)}</a>`;
const kicker=(n,s)=>`<div class="kicker eyebrow"><span>${n}</span><i></i>${s}</div>`;
const tags=tools=>`<ul class="tags">${tools.map(t=>`<li>${t}</li>`).join('')}</ul>`;

function work(l) {
  const featured=projects(l);
  const cards=[...featured];
  cards.splice(1,0,{
    id:'pestmotion',name:'PestMotion',version:l('Research','本科科研'),
    summary:l('How does an agricultural robot follow a moving insect? Watch one jump in slow motion and compare each forecast with what happened next.','农业机器人怎样跟住一只跳起来的虫子？慢放一段起跳和落地的画面，看看预测点和实际轨迹相差多远。'),
    tools:['K230','Jetson Orin NX','TensorRT','ROS 2']
  });
  const smaller=[
    ['RecallForge AI','recallforge-ai','book',l('Trace study cards and mock exams back to the source page or slide.','从学习卡片和模拟题回溯到文档原页或课件原文。')],
    ['Meridian Alpha','meridian-alpha','graph',l('Replay portfolio decisions with a SQLite ledger and recorded risk checks.','借助 SQLite 账本和风险检查记录，回放组合决策过程。')]
  ];
  return `<section id="projects" class="chapter" aria-labelledby="projects-heading">
    <div class="wrap">
      ${kicker('01',l('Selected work','作品集'))}
      <div class="section-head">
        <h2 id="projects-heading">${l('Selected projects','精选项目')}</h2>
        ${external(github+'?tab=repositories',l('All repositories','全部仓库'))}
      </div>
      <div class="projects-grid">
        ${cards.map(p=>`<article class="project-card" data-id="${p.id}">
          <div class="project-art">${drawings[p.id]()}<span class="version">${p.version}</span></div>
          <div class="card-copy">
            <h3><a ${p.repo?`href="${github}/${p.repo}" data-project="${p.id}" aria-haspopup="dialog"`:'href="#jump"'}>${p.name}<span class="corner">${icon(p.repo?'right':'down',21)}</span></a></h3>
            <p>${p.summary}</p>
            ${tags(p.tools)}
          </div>
        </article>`).join('')}
        ${smaller.map(([name,repo,sym,desc])=>`<a class="repo-tile" href="${github}/${repo}" target="_blank" rel="noopener">
          ${icon(sym,25)}<div><h3>${name}</h3><p>${desc}</p></div>${icon('external',19)}
        </a>`).join('')}
      </div>
      ${featured.map(p=>`<dialog class="project-dialog" id="project-${p.id}" aria-labelledby="${p.id}-title">
        <div class="modal-inner">
          <div class="modal-tools"><span class="eyebrow">${p.tag} · ${p.version}</span>
            <button type="button" class="plain close" aria-label="${l('Close project','关闭项目')}" autofocus>${icon('close')}</button>
          </div>
          <h3 id="${p.id}-title">${p.name}</h3>
          <p class="dialog-lead">${p.detail}</p>
          <div class="modal-links">${external(github+'/'+p.repo,icon('github',17)+l('Repository','项目仓库'))}
            ${p.links.map(([label,url])=>external(url,label)).join('')}
          </div>
          ${demos[p.id](l)}
          <dl class="notes">${p.points.map(([label,desc])=>`<div><dt>${label}</dt><dd>${desc}</dd></div>`).join('')}</dl>
        </div>
      </dialog>`).join('')}
    </div>
  </section>`;
}

function research(l,prefix){
  // Midpoints of the four-frame holds in the quarter-speed pass, starting at 5.2 s.
  const moments=[
    [267,l('Takeoff','起跳')],[284,l('Apex','最高点')],
    [297,l('Descent','下降')],[307,l('Landing','落地')]
  ];
  const tracks=[
    ['target',l('Algorithm · Motion prediction','算法 · 轨迹与预测'),[
      l('Two insects disappear behind a leaf. Did they cross paths or turn back? I vary the distance between two simulated tracks and the time between observations. I use IDF1 to measure how consistently the tracker keeps the two identities straight.','两只虫在叶片背后消失，又从两侧出现。它们是擦肩而过，还是各自折返？我在仿真里改变两条轨迹的间距和采样频率，用 IDF1 衡量跟踪器能否一直认对目标。'),
      l('A short stretch of track reveals a turn. A longer one smooths out jitter. My multi-scale predictor weighs both using recent errors at each horizon. Watch the orange dots change direction as the insect starts to fall.','短轨迹能及时反映转弯，长轨迹能平滑抖动。多尺度预测器根据各个预测时距下的近期误差，调整长短两段轨迹的权重。看一看跳跃回放，虫子开始下落时，橙色预测点什么时候跟着转向？')
    ],['Kalman','CV / CA','CTRV-lite','IMM','IDF1']],
    ['chip',l('Vision · Two cameras, four views','视觉 · 两路相机，四个视图'),[
      l('We completed Phase I on-device integration. A Kendryte K230 running CanMV sends two 1080p video streams over USB to a Jetson Orin NX. I can follow both feeds side by side in the Windows workbench.','我们完成了第一阶段实机联调。运行 CanMV 的 Kendryte K230 通过 USB 向 Jetson Orin NX 传送两路 1080p 视频。在 Windows 工作台上，我能并排回看两路画面。'),
      l('For each frame, TensorRT processes a full view of the plant and a closer crop together. We merge duplicate boxes before updating the tracks for that camera. I use frame timestamps to trace delays from capture through decoding and inference.','TensorRT 把同一帧的全图和局部一起送入模型。全图交代目标在植株上的位置，局部便于看清小目标。合并重复的检测框后，再更新这一路的轨迹。我对照每帧的时间戳，找出延迟积累在采集、解码还是推理环节。')
    ],['H.264','NVDEC','YOLO','TensorRT','CUDA Graphs']],
    ['orbit',l('Robotics · Planning the next view','机器人 · 选择下一处观察点'),[
      l('A planner needs to know how old a prediction is. I replay two simulated streams over ROS 2 and DDS, pause one receiver and check whether old observations arrive in a burst when it resumes.','规划模块收到一条预测时，先要知道这条消息在路上花了多久。我用 ROS 2 和 DDS 回放两路仿真数据，暂停接收其中一路，再看恢复时旧观测会不会集中涌入。'),
      l('In Gazebo, our team fused wheel and IMU data, mapped the scene and used Nav2 to revisit a goal. Next I want to map the tracked insect into robot coordinates and test when moving along a crop row gives the camera a clearer view.','在 Gazebo 中，团队融合车轮里程计和惯性测量数据，建图后用 Nav2 引导机器人返回目标点。接下来，我想把虫子的位置映射到车体坐标系，试试视线被叶片挡住时，沿作物行移动多远能再看见它。')
    ],['ROS 2 Jazzy','Gazebo','EKF','SLAM Toolbox','Nav2']]
  ];
  return `<section id="research" class="chapter alternate" aria-labelledby="research-heading">
    <div class="wrap" id="identity">
      ${kicker('02',l('Research · Agricultural robotics','本科科研 · 智慧农业机器人'))}
      <div class="section-head"><h2 id="research-heading">PestMotion</h2>
        ${external(github+'/SiriZhao/blob/main/'+l('README.md','README.zh-CN.md')+'#02--pestmotion',l('Research notes','研究笔记'))}
      </div>
      <div class="research-grid" id="jump">
        <div class="workbench">
          <div class="bench-head">
            <div class="choices" role="group" aria-label="${l('PestMotion demonstrations','PestMotion 演示')}">
              <button type="button" data-view="sim" aria-pressed="true">${l('Forecast','预测模拟')}</button>
              <button type="button" data-view="identity" aria-pressed="false">${l('Tracking','目标跟踪')}</button>
              <button type="button" data-view="clip" aria-pressed="false">${l('Jump replay','跳跃回放')}</button>
            </div>
          </div>
          <div data-display="sim">
            <svg id="forecast" role="img" aria-label="${l('A synthetic curved path and a constant-velocity prediction','合成曲线与匀速预测对照')}" viewBox="0 0 640 338">
              <defs>
                <pattern id="measurement-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="currentColor" fill="none"/></pattern>
                <radialGradient id="focus-glow"><stop stop-color="#51d5c1" stop-opacity=".27"/><stop offset="1" stop-color="#51d5c1" stop-opacity="0"/></radialGradient>
              </defs>
              <rect width="640" height="338" fill="url(#measurement-grid)"/>
              <g fill="none" stroke-linejoin="round" stroke-linecap="round">
                <path d="M20 36V20H36M604 20H620V36M20 302V318H36M604 318H620V302" stroke="var(--dim)" stroke-width="2"/>
                <path id="course" stroke="var(--dim)" stroke-opacity=".54" stroke-width="2.4" stroke-dasharray="2 8"/>
                <path id="past" stroke="var(--accent)" stroke-width="3.3"/>
                <path id="future" stroke="var(--blue)" stroke-width="3"/>
                <path id="projection" stroke="var(--warning)" stroke-width="3" stroke-dasharray="7 6"/>
                <path id="residual" stroke="var(--dim)" stroke-width="1.7" stroke-dasharray="2 5"/>
                <g id="target"><circle r="51" fill="url(#focus-glow)"/><path stroke="var(--accent)" stroke-width="2.5" d="M-16-7v-9h9M7-16h9v9M16 7v9h-9M-7 16h-9V7"/><circle r="5" fill="var(--accent)"/></g>
                <circle id="actual" r="6" fill="var(--blue)"/>
                <circle id="predicted" r="6" fill="var(--panel)" stroke="var(--warning)" stroke-width="3"/>
              </g>
            </svg>
            <div class="legend"><span>${l('Observed','观测轨迹')}</span><span>${l('Future path','后续轨迹')}</span><span>${l('CV forecast','匀速预测')}</span></div>
            <div class="sim-actions">
              <button class="plain bordered stopped" data-run type="button" data-play="${l('Run simulation','播放模拟')}" data-stop="${l('Pause simulation','暂停模拟')}" aria-label="${l('Run simulation','播放模拟')}">${icon('play',17)}${icon('pause',17)}</button>
              <label class="slider">${l('Horizon','预测时长')}<input type="range" id="horizon" min="50" max="1000" step="50" value="250"><output for="horizon">250 ms</output></label>
              <div class="residual">${l('Error','误差')} <strong data-error>–</strong></div>
            </div>
            <p class="caption">${l('Synthetic trajectory, in pixels. Move the slider to see how a turn changes the forecast error.','合成轨迹，单位为像素。拖动滑块，观察转弯如何影响预测误差。')}</p>
          </div>
          ${identityDemo(l)}
          <div data-display="clip" hidden>
            <div class="replay-media">
              <video controls playsinline preload="none" poster="${prefix}assets/pestmotion-poster.png"
                aria-label="${l('PestMotion Studio, takeoff to landing','PestMotion Studio 起跳与落地回放')}" aria-describedby="jump-caption" src="${prefix}assets/pestmotion.mp4"></video>
              <button type="button" class="continue-video" hidden aria-label="${l('Resume playback','继续播放')}">${icon('play',21)}</button>
            </div>
            <div class="choices freeze" role="group" aria-label="${l('Pause the slow replay at a key frame','定格慢放画面')}">
              ${moments.map(([frame,label])=>`<button type="button" data-seek="${((130+(frame-254)*4+2)/25).toFixed(2)}">${label}</button>`).join('')}
            </div>
            <p class="caption" id="jump-caption">${l('The blue line traces the jump. Orange dots show forecasts 50, 100 and 250 ms ahead. On the second pass, the rings mark predictions made 100 ms earlier. Watch how they line up with the descent.','蓝线记录已走过的轨迹，橙点标出 50、100 和 250 毫秒后的预测位置。第二遍放慢到四分之一速，空心圆标出 100 毫秒前的预测。沿蓝线往下看，目标落地前，哪些预测点最贴近轨迹？')}</p>
            <a class="text-link" href="${prefix}assets/pestmotion.mp4" download="PestMotion-Jump.mp4">${l('Download replay · 15 s','下载回放 · 15 秒')}${icon('down',16)}</a>
          </div>
        </div>
        <div class="study">
          <p class="question">${l('Where will the insect be when the robot reacts?','机器人做出反应时，虫子会在哪里？')}</p>
          ${tracks.map(([sym,title,body,tools],i)=>`<details name="tracks" ${i?'':'open'}>
            <summary>${icon(sym,19)}<span>${title}</span>${icon('plus',18)}</summary>
            <div>${body.map(text=>`<p>${text}</p>`).join('')}${tags(tools)}</div>
          </details>`).join('')}
        </div>
      </div>
    </div>
  </section>`;
}

function stack(l){
  const areas=toolkit(l);
  const featured=projects(l);
  function example(to){
    if(to==='research')return `<a class="text-link" href="#research">PestMotion${icon('up',16)}</a>`;
    const project=featured.find(p=>p.id===to);
    return `<a class="text-link" href="${github}/${project.repo}" data-project="${to}" aria-haspopup="dialog">${project.name}${icon('right',16)}</a>`;
  }
  return `<section id="toolkit" class="chapter" aria-labelledby="toolkit-heading">
    <div class="wrap">${kicker('03',l('Engineering','工程实践'))}
      <div class="section-head">
        <h2 id="toolkit-heading">${l('Technical toolkit','技术栈')}</h2>
        <label class="filter">${icon('search',18)}<input type="search" id="filter" placeholder="${l('Find a tool','查找技术或工具')}" aria-label="${l('Filter by technology or project','按技术或项目筛选')}" aria-controls="toolkit-table" aria-keyshortcuts="/" autocomplete="off" maxlength="64"><kbd aria-hidden="true">/</kbd></label>
      </div>
      <table id="toolkit-table" class="areas" role="table" aria-labelledby="toolkit-heading">
        <thead role="rowgroup"><tr role="row">
          <th scope="col" role="columnheader">${l('Area','方向')}</th>
          <th scope="col" role="columnheader">${l('Project','项目')}</th>
          <th scope="col" role="columnheader">${l('Tools & examples','技术与实践')}</th>
        </tr></thead>
        <tbody role="rowgroup">${areas.map(([sym,title,tools,desc,to])=>`<tr class="area" role="row">
          <th scope="row" role="rowheader"><span class="area-label">${icon(sym,22)}${title}</span></th>
          <td class="area-project" role="cell">${example(to)}</td>
          <td class="area-tools" role="cell"><details>
            <summary><span class="tools">${tools.split('|').map(t=>`<span>${t}</span>`).join(' ')}</span>
              <span class="area-sr">${l('Project example','项目实例')}</span>${icon('plus',18)}</summary>
            <p>${desc}</p>
          </details></td>
        </tr>`).join('')}</tbody>
      </table>
      <p class="area-result" role="status" data-empty="${l('No matching tools. Try “Python”, “MCP” or “ROS”.','没有匹配项，试试 Python、MCP 或 ROS。')}"></p>
    </div>
  </section>`;
}

function contributions(l){
  const dayFormat=new Intl.DateTimeFormat(l('en-US','zh-CN'),{month:'short',day:'numeric',timeZone:'UTC'});
  const months=[];
  const cells=activity.counts.map((n,i)=>{
    const date=new Date(Date.parse(activity.start)+86400000*i);
    if(date.getUTCDate()===1 && i<activity.counts.length-10)
      months.push(`<span style="grid-column:${Math.floor(i/7)+1}">${date.toLocaleDateString(l('en-US','zh-CN'),{month:'short',timeZone:'UTC'})}</span>`);
    return `<i class="level${activity.levels[i]}" data-tip="${dayFormat.format(date)} · ${n}"></i>`;
  }).join('');
  return `<div class="activity">
    <div class="activity-head"><h3>${icon('github',21)}${l('GitHub contributions','GitHub 贡献')}</h3>
      ${external(github+'?tab=overview',l('View on GitHub','查看最新数据'))}</div>
    <div class="calendar" role="img" aria-label="${activity.start} – ${activity.end}, ${activity.total} ${l('contributions','次贡献')}">
      <div class="months">${months.join('')}</div>
      <div class="days">${cells}</div>
    </div>
    <div class="activity-meta"><span><b>${activity.total.toLocaleString('en-US')}</b> ${l('contributions','次贡献')} · ${activity.start} – ${activity.end}</span>
      <span class="key">${l('Less','少')}${[0,1,2,3,4].map(n=>`<i class="level${n}"></i>`).join('')}${l('More','多')}</span></div>
  </div>`;
}

function resume(l,prefix){
  const url=prefix+'assets/xinrui-zhao-resume.pdf';
  const download=`<a class="text-link" href="${url}" download="Xinrui-Zhao-Resume.pdf">${l('Download PDF','下载 PDF')}${icon('down',16)}</a>`;
  return `<section id="resume" class="resume" aria-labelledby="resume-heading">
    <div>
      <h3 id="resume-heading">${icon('file',21)}${l('Internship interests','实习意向')}</h3>
      <p>${l('I’m looking for internships in embodied AI, perception and motion prediction for autonomous driving, or AI agent development.','我希望把目标跟踪和运动预测的研究带到具身智能与智能驾驶场景，也在寻找 AI Agent 开发实习。')}</p>
    </div>
    <div class="resume-actions">
      <a class="button secondary" data-resume href="${url}" type="application/pdf" hreflang="zh-CN" target="_blank" rel="noopener">${l('Résumé in Chinese','查看简历')}${icon('external',16)}</a>
      ${download}
    </div>
    <dialog class="resume-preview" aria-labelledby="resume-title">
      <div class="modal-tools">
        <h3 id="resume-title">${l('Résumé in Chinese','赵鑫睿 · 实习简历')}</h3>
        ${external(url,l('Open PDF','打开 PDF'))}
        ${download}
        <button class="plain close" type="button" aria-label="${l('Close résumé','关闭简历')}" autofocus>${icon('close')}</button>
      </div>
      <div class="sheet-scroll">
        <button class="sheet" type="button" aria-pressed="false" aria-label="${l('Enlarge résumé','放大简历')}">
          <img loading="lazy" src="${prefix}assets/xinrui-zhao-resume.png" width="1440" height="2036"
            alt="${l('Xinrui Zhao’s one-page résumé in Chinese. Open the PDF for selectable text and project links.','赵鑫睿的单页实习简历。打开 PDF 可选取文字、访问项目链接。')}">
        </button>
      </div>
    </dialog>
  </section>`;
}

function about(l,prefix){
  return `<section id="about" class="chapter alternate" aria-labelledby="about-heading">
    <div class="wrap">
      ${kicker('04',l('About','关于我'))}
      <div class="about-grid">
        <div>
          <h2 id="about-heading">${l('Behind the code','代码背后')}</h2>
          <p>${l('I started at Nanjing Agricultural University in 2025. I’m majoring in agronomy and minoring in computer science and technology.','我是 Siri Zhao，南京农业大学 2025 级本科生，主修农学，辅修计算机科学与技术。')}</p>
          <p>${l('I build tools I wish I had in class. One lets me edit the equations in my notes after exporting them to Word. Another lets me step through a program and find the line that changed the answer.','有些项目的灵感来自课堂。整理实验笔记时，我想把公式带到 Word 里接着改。学算法时，我又想把程序倒回去几步，看看究竟是哪一行改写了答案。')}</p>
        </div>
        <div class="interests">
          <h3>${l('What I’m exploring','正在探索')}</h3>
          <div>${icon('nodes')}<span>${l('AI applications and multi-agent systems','AI 应用与多智能体协作')}</span></div>
          <div>${icon('eye')}<span>${l('Computer vision, embedded systems and edge AI','计算机视觉、嵌入式系统与边缘智能')}</span></div>
          <div>${icon('layer')}<span>${l('Software systems and algorithm engineering','软件系统与算法工程')}</span></div>
          <div>${icon('orbit')}<span>${l('Robotics, intelligent driving and autonomous systems','机器人、智能驾驶与自主系统')}</span></div>
          <div>${icon('chip')}<span>${l('Precision agriculture, smart manufacturing and automation','精准农业、智能制造与工业自动化')}</span></div>
        </div>
      </div>
      ${resume(l,prefix)}
      ${openSource(l)}
      ${contributions(l)}
      <div class="connect">
        <div><h3>${l('Let’s compare notes.','欢迎交流。')}</h3>
          <p>${l('I’d love to hear about your research or what you built with one of my projects.','欢迎聊聊你的研究，或分享你用这些项目做了什么。')}</p></div>
        <div class="contact-links">${external(github,icon('github',19)+'@SiriZhao','button primary')}${external(github+'/CleanText-Studio/discussions',l('Discussions','项目讨论'))}</div>
      </div>
    </div>
  </section>
  <footer><div class="wrap footer-bar"><a class="brand" href="#home">${mark}Siri Zhao</a>
    ${external(github+'/sirizhao.github.io',l('Site source','网站源码'))}
    <a class="text-link" href="#home">${l('Back to top','回到顶部')}${icon('up',16)}</a></div></footer>`;
}

export function sections(l,zh,prefix) { return work(l)+research(l,prefix)+stack(l)+about(l,prefix); }
