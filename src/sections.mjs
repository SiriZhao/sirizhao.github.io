import {readFileSync} from 'node:fs';
import {icon,mark} from './icons.mjs';
import {drawings} from './drawings.mjs';
import {demos} from './demos.mjs';
import {github,projects,toolkit} from './profile.mjs';
import {openSource} from './contributions.mjs';

const activity=JSON.parse(readFileSync(new URL('activity.json',import.meta.url)));
const external=(href,text,cls='text-link')=>`<a class="${cls}" href="${href}" target="_blank" rel="noopener">${text}${icon('external',17)}</a>`;
const kicker=(n,s)=>`<div class="kicker eyebrow"><span>${n}</span><i></i>${s}</div>`;
const tags=tools=>`<ul class="tags">${tools.map(t=>`<li>${t}</li>`).join('')}</ul>`;

function work(l) {
  const featured=projects(l);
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
        ${featured.map(p=>`<article class="project-card" data-id="${p.id}">
          <div class="project-art">${drawings[p.id]()}<span class="version">${p.version}</span></div>
          <div class="card-copy">
            <h3><a href="${github}/${p.repo}" data-project="${p.id}" aria-haspopup="dialog">${p.name}<span class="corner">${icon('right',21)}</span></a></h3>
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
  const tracks=[
    ['target',l('Motion prediction','运动预测'),l('Live and recorded detections go through the same tracker. I match detections to tracks, update each with a Kalman filter and compare forecasts against later observations. Replaying a turn shows when a change of model helps.','实时检测与录像回放共用一套跟踪流程。我把检测结果匹配到轨迹，用卡尔曼滤波更新状态，再与后续观测对照。回看一段转弯，就能看出什么时候换模型更合适。'),['Kalman','CV / CA','CTRV-lite','IMM']],
    ['chip',l('Edge vision','边缘视觉'),l('We completed Phase I on-device integration with a K230 running CanMV and the host workbench. On Jetson Orin NX, I time capture, transmission, decoding and inference for each frame to find the source of delays.','我们完成了第一阶段实机联调，把运行 CanMV 的 K230 视觉端接到了主机工作台上。在 Jetson Orin NX 上，我逐帧记录采集、传输、解码和推理耗时，定位延迟从哪一步开始累积。'),['CanMV','YOLO','OpenCV','GStreamer']],
    ['orbit',l('Robot navigation','机器人导航'),l('In Gazebo our team combined wheel odometry with IMU readings to map the environment and navigate. I replay predicted paths over ROS 2 and DDS to study how a delay affects the receiving node. Next I want to map these paths into the robot’s coordinate frame for planning.','在 Gazebo 仿真里，团队融合轮式里程计和惯性测量数据，完成建图与导航。我用 ROS 2 和 DDS 回放预测轨迹，观察接收端怎样应对消息延迟。下一步，我想把轨迹映射到车体坐标系，供路径规划使用。'),['ROS 2 Jazzy','Gazebo Harmonic','EKF','Nav2']]
  ];
  return `<section id="research" class="chapter alternate" aria-labelledby="research-heading">
    <div class="wrap">
      ${kicker('02',l('Research · Computer vision','科研 · 计算机视觉'))}
      <div class="section-head"><h2 id="research-heading">PestMotion</h2>
        ${external(github+'/SiriZhao/blob/main/'+l('README.md','README.zh-CN.md')+'#02--pestmotion',l('Research notes','研究笔记'))}
      </div>
      <div class="research-grid">
        <div class="workbench">
          <div class="bench-head">
            <div class="choices">
              <button type="button" data-view="sim" aria-pressed="true">${l('Simulation','预测模拟')}</button>
              <button type="button" data-view="clip" aria-pressed="false">${l('Workbench replay','工作台回放')}</button>
            </div>
            <span class="eyebrow">${l('Track','轨迹')} 01</span>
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
              <label class="slider">${l('Horizon','预测时长')}<input type="range" id="horizon" min="100" max="1000" step="50" value="650"><output for="horizon">650 ms</output></label>
              <div class="residual">${l('Error','误差')} <strong data-error>–</strong></div>
            </div>
            <p class="caption">${l('Synthetic trajectory, in pixels. Move the slider to see how a turn changes the forecast error.','合成轨迹，单位为像素。拖动滑块，观察转弯如何影响预测误差。')}</p>
          </div>
          <div data-display="clip" hidden>
            <video controls playsinline preload="none" aria-label="${l('PestMotion workbench replay, four tracked objects','PestMotion 工作台回放，展示四条目标轨迹')}" src="${prefix}assets/pestmotion.mp4"></video>
            <p class="caption">${l('12-second workbench capture. Four tracks, predictions and timing data using a general-purpose COCO detector.','12 秒工作台实录。使用通用 COCO 检测器，展示四条轨迹、预测结果和计时数据。')}</p>
            ${external(github+'/SiriZhao/blob/main/assets/profile/pestmotion-workbench.mp4',l('Original recording','原始回放'))}
          </div>
        </div>
        <div class="study">
          <p class="question">${l('By the time an agricultural robot responds, where will the target be?','等农业机器人作出反应时，目标已经移到了哪里？')}</p>
          ${tracks.map(([sym,title,body,tools],i)=>`<details name="tracks" ${i?'':'open'}>
            <summary>${icon(sym,19)}<span>${title}</span>${icon('plus',18)}</summary>
            <div><p>${body}</p>${tags(tools)}</div>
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

function about(l){
  return `<section id="about" class="chapter alternate" aria-labelledby="about-heading">
    <div class="wrap">
      ${kicker('04',l('About','关于我'))}
      <div class="about-grid">
        <div>
          <h2 id="about-heading">${l('Behind the code','代码背后')}</h2>
          <p>${l('I’m Siri Zhao, an undergraduate at Nanjing Agricultural University. I joined in 2025 and study agronomy with a minor in computer science and technology.','我是 Siri Zhao，南京农业大学 2025 级本科生，主修农学，辅修计算机科学与技术。')}</p>
          <p>${l('I build tools I wish I had in class. One lets me edit the equations in my notes after exporting them to Word. Another lets me step through a program and find the line that changed the answer.','我做的工具，大多是自己上课时想用的。整理实验笔记时，我想把公式带到 Word 里接着改。学算法时，我又想把程序倒回去几步，看看究竟是哪一行改写了答案。')}</p>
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
      ${openSource(l)}
      ${contributions(l)}
      <div class="connect">
        <div><h3>${l('Let’s compare notes.','欢迎交流。')}</h3>
          <p>${l('I’m open to research collaborations and internships in AI, robotics and software.','欢迎交流 AI、机器人和软件方向的科研合作与实习机会。')}</p></div>
        <div class="contact-links">${external(github,icon('github',19)+'@SiriZhao','button primary')}${external(github+'/CleanText-Studio/discussions',l('Discussions','项目讨论'))}</div>
      </div>
    </div>
  </section>
  <footer><div class="wrap footer-bar"><a class="brand" href="#home">${mark}Siri Zhao</a>
    ${external(github+'/sirizhao.github.io',l('Site source','网站源码'))}
    <a class="text-link" href="#home">${l('Back to top','回到顶部')}${icon('up',16)}</a></div></footer>`;
}

export function sections(l,zh,prefix) { return work(l)+research(l,prefix)+stack(l)+about(l); }
