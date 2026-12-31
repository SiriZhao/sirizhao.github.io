import {readFileSync} from 'node:fs';
import {icon,mark} from './icons.mjs';
import {drawings} from './drawings.mjs';
import {demos} from './demos.mjs';
import {github,projects,toolkit} from './profile.mjs';
import {fieldDemo} from './field.mjs';
import {identityDemo} from './identity.mjs';
import {openSource} from './contributions.mjs';

const activity=JSON.parse(readFileSync(new URL('activity.json',import.meta.url)));
const external=(href,text,cls='text-link')=>`<a class="${cls}" href="${href}" target="_blank" rel="noopener">${text}${icon('external',17)}</a>`;
const kicker=(n,s)=>`<div class="kicker eyebrow"><span>${n}</span><i></i>${s}</div>`;
const tags=tools=>`<ul class="tags">${tools.map(t=>`<li>${t}</li>`).join('')}</ul>`;

function work(l) {
  const featured=projects(l);
  const cards=[{
    id:'pestmotion',name:'PestMotion',version:l('Research','本科科研'),
    tag:l('Soybean pest control','智能大豆除虫机器人'),
    summary:l('Our team adapted a RoboMaster infantry robot to patrol soybean fields autonomously and kill insect pests with a laser. I’m responsible for the Jetson computer and robot simulation. Here’s how I track a jumping insect.','我们基于 RoboMaster 步兵战车做了一台智能大豆除虫机器人。它能在田间自动巡检，用激光杀虫。我负责 Jetson 主机和机器人仿真。点开回放，看看虫子跳起来时，算法怎么跟住它。'),
    tools:['Jetson Orin NX','TensorRT','ROS 2','Gazebo']
  },...featured];
  const smaller=[
    ['RecallForge AI','recallforge-ai','book',l('Make flashcards from a PDF and jump back to the page you studied.','把讲义做成学习卡片和模拟题，复习时能翻回原文。')],
    ['Meridian Alpha','meridian-alpha','graph',l('Revisit a simulated trade and see the market data behind it.','回看模拟交易，查到做决定时的行情和风险记录。')]
  ];
  return `<section id="projects" class="chapter" aria-labelledby="projects-heading">
    <div class="wrap">
      ${kicker('01',l('Projects','项目'))}
      <div class="section-head">
        <h2 id="projects-heading">${l('Featured projects','代表项目')}</h2>
        ${external(github+'?tab=repositories',l('All repositories','全部仓库'))}
      </div>
      <div class="projects-grid">
        ${cards.map((p,i)=>`<article class="project-card" data-id="${p.id}">
          <div class="project-art">${drawings[p.id](l)}<span class="art-label"><b>${String(i+1).padStart(2,'0')}</b>${p.tag}</span><span class="version">${p.version}</span></div>
          <div class="card-copy">
            <h3><a ${p.repo?`href="${github}/${p.repo}" data-project="${p.id}" aria-haspopup="dialog"`:'href="#jump"'}>${p.name}<span class="corner">${icon(p.repo?'right':'down',21)}</span></a></h3>
            <p>${p.summary}</p>
            ${tags(p.tools)}
            ${p.repo?'':`<span class="watch-jump">${icon('play',15)}${l('Watch the jump · 15 s','看起跳与落地 · 15 秒')}</span>`}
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
  const clip=prefix+'assets/pestmotion'+l('','-zh')+'.mp4';
  const poster=prefix+'assets/pestmotion-poster'+l('','-zh')+'.png';
  const questions={
    sim:l('What happens when the target turns?','目标突然转弯，预测还准吗？'),
    identity:l('Did the two insects trade places?','叶子后面出来的，还是刚才那只吗？'),
    field:l('How does the robot get around an obstacle?','路被挡住了，机器人怎么走？'),
    clip:l('How do you follow an insect in midair?','虫子跳起来，机器人怎么跟上？')
  };
  const tracks=[
    ['target',l('Tracking and prediction','跟踪与预测'),[
      l('Two insects disappear behind a leaf. Did they pass each other or turn back? Try both paths in the tracking demo. I use crossings like this to find out when my tracker confuses one insect for the other.','两只虫子同时钻到叶片后面。再出现时，它们是擦肩而过了，还是各自掉了头？在「目标跟踪」里换个走法试试。我用这样的例子研究算法在什么情况下会把两只虫子认反。'),
      l('For the jump replay, I use a short stretch of track to catch a sudden turn and a longer one to smooth out jitter. Recent errors tell the predictor how much weight to give each one at 50, 100 and 250 milliseconds.','看最近几帧，容易发现虫子突然转向。多看一段，预测就不容易被画面抖动带偏。跳跃回放里的算法会根据最近的误差，分别调整两段轨迹在 50、100 和 250 毫秒预测中的权重。')
    ],['Kalman','CV / CA','CTRV-lite','IMM','IDF1']],
    ['chip',l('Two cameras and a Jetson','两台相机和一台 Jetson'),[
      l('We completed the first phase of on-device integration. A K230 running CanMV sends two 1080p video streams over USB. On the Jetson Orin NX I decode both with NVDEC and run the YOLO model my teammates work on.','第一阶段实机联调已经完成。K230 运行 CanMV，通过 USB 传来两路 1080p 视频。我在 Jetson Orin NX 上用 NVDEC 解码，部署并运行队友负责的 YOLO 模型。'),
      l('I send a full frame and a close crop through TensorRT together. The crop helps pick out a small insect. The full frame shows where it is on the plant. I merge duplicate boxes and use timestamps to track down delays in the Windows replay tool.','我把同一帧的全图和局部一起交给 TensorRT。放大局部能看清小目标，全图能看出它在植株的什么位置。合并重复的检测框后，我可以在 Windows 工作台上并排回放两路录像，逐帧查找延迟。')
    ],['H.264','NVDEC','YOLO','TensorRT','CUDA Graphs']],
    ['orbit',l('Robot simulation and navigation','机器人仿真与导航'),[
      l('I use Gazebo to simulate patrols between rows of soybeans. I combine wheel odometry and IMU readings, build a map with SLAM Toolbox and use AMCL and Nav2 to get back to a chosen spot. Try blocking a few lanes in the route demo to see A* find another way through the rows.','我在 Gazebo 里模拟机器人沿着大豆行巡检，融合车轮里程计和惯性测量数据，用 SLAM Toolbox 建图、AMCL 定位、Nav2 导航。在「导航仿真」里试着挡住几条路，看看 A* 怎么帮机器人绕过去。'),
      l('I also replay messages over ROS 2 and DDS. If a forecast looks 100 milliseconds ahead and spends 60 in transit, the robot has 40 left to act. Next I’ll join the RoboMaster work and connect the Jetson to the C board and chassis controls.','我还用 ROS 2 和 DDS 回放消息，测量延迟。比如，预测的是 100 毫秒后的位置，传输用掉 60 毫秒，就只剩 40 毫秒让机器人反应。接下来我会参与 RoboMaster 开发，和队友一起联调 Jetson、C 板和底盘控制系统。')
    ],['ROS 2 Jazzy','Gazebo','EKF','SLAM Toolbox','Nav2','A*']]
  ];
  return `<section id="research" class="chapter alternate" aria-labelledby="research-heading">
    <div class="wrap" id="identity">
      ${kicker('02',l('Research · Soybean pest control','本科科研 · 智能大豆除虫机器人'))}
      <div class="section-head"><h2 id="research-heading">PestMotion</h2>
        ${external(github+'/SiriZhao/blob/main/'+l('README.md','README.zh-CN.md')+'#01--pestmotion',l('Project on GitHub','阅读项目介绍'))}
      </div>
      <div class="research-grid" id="jump">
        <div class="workbench" id="route">
          <div class="bench-head">
            <div class="choices" role="group" aria-label="${l('PestMotion demonstrations','PestMotion 演示')}">
              <button type="button" data-view="sim" data-question="${questions.sim}" aria-pressed="true">${l('Forecast','预测模拟')}</button>
              <button type="button" data-view="identity" data-question="${questions.identity}" aria-pressed="false">${l('Tracking','目标跟踪')}</button>
              <button type="button" data-view="field" data-question="${questions.field}" aria-pressed="false">${l('Route','导航仿真')}</button>
              <button type="button" data-view="clip" data-question="${questions.clip}" aria-pressed="false">${l('Replay','跳跃回放')}</button>
            </div>
          </div>
          <div data-display="sim">
            <svg id="forecast" role="img" aria-label="${l('A simulated turn and a constant-velocity forecast','模拟一个转弯，对照匀速预测和实际路径')}" viewBox="0 0 640 338">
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
              <label class="slider">${l('Horizon','预测时长')}<input type="range" id="horizon" min="50" max="1000" step="50" value="250"><output for="horizon" data-unit="${l('ms','毫秒')}">250 ${l('ms','毫秒')}</output></label>
              <div class="residual">${l('Error','误差')} <strong data-error data-unit="${l('px','像素')}">–</strong></div>
            </div>
            <p class="caption">${l('Drag the slider to predict further ahead. Watch the gap between the two dots as the simulated target turns.','拖动滑块，试着往更远的时间预测。模拟的目标转弯时，看看预测点和实际位置差了多少。')}</p>
          </div>
          ${identityDemo(l)}
          ${fieldDemo(l)}
          <div data-display="clip" hidden>
            <div class="replay-media">
              <video controls playsinline preload="none" poster="${poster}"
                aria-label="${l('PestMotion Studio, takeoff to landing','PestMotion Studio 起跳与落地回放')}" aria-describedby="jump-caption" src="${clip}"></video>
              <button type="button" class="continue-video" hidden aria-label="${l('Resume playback','继续播放')}">${icon('play',21)}</button>
            </div>
            <div class="choices freeze" role="group" aria-label="${l('Pause the slow replay at a key frame','定格慢放画面')}">
              ${moments.map(([frame,label])=>`<button type="button" data-seek="${((130+(frame-254)*4+2)/25).toFixed(2)}">${label}</button>`).join('')}
            </div>
            <p class="caption" id="jump-caption">${l('The blue line traces the insect’s path. The orange dots predict where it will be in 50, 100 and 250 milliseconds. In the slower replay, each ring marks a prediction made 100 milliseconds earlier. Compare it with the blue line as the insect falls.','蓝线是虫子走过的轨迹，橙点是模型预测的 50、100 和 250 毫秒后的位置。第二遍是慢动作，空心圆标出了 100 毫秒前的预测。试着停在下降那一帧，对照蓝线看看差了多少。')}</p>
            <a class="text-link" href="${clip}" download="PestMotion-Jump${l('','-zh')}.mp4">${l('Download replay · 15 s','下载回放 · 15 秒')}${icon('down',16)}</a>
          </div>
        </div>
        <div class="study">
          <p class="question">${questions.clip}</p>
          <p class="roles"><span class="robot-purpose">${l('Built on the RoboMaster infantry platform, PestMotion patrols soybean fields autonomously and uses a laser to kill insect pests.','这台机器人由 RoboMaster 步兵战车改造而来，能在大豆行间自动巡检，也能用激光杀虫。')}</span> ${l('I’m responsible for the NVIDIA Jetson host and robot simulation. My teammates focus on YOLO vision, mechanical design and fabrication, and RoboMaster development. I’ll be joining them on RoboMaster next.','我负责 NVIDIA Jetson 主机和机器人仿真。队友主要负责 YOLO 视觉、机械设计与制造，以及 RoboMaster 开发。接下来我也会参与 RoboMaster 的开发和联调。')}</p>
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
      <p>${l('I’m looking for internships in embodied AI, perception and motion prediction for autonomous driving, or AI agent development. I particularly enjoy testing how a robot’s vision model responds to changes in lighting and camera angle.','我想找一份具身智能、智能驾驶感知与预测，或 AI 智能体开发方向的实习。我尤其喜欢在机器人上调试视觉模型，看看换了光线和视角，效果会怎么变。')}</p>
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
      ${kicker('04',l('Background','个人经历'))}
      <div class="about-grid">
        <div>
          <h2 id="about-heading">${l('About me','关于我')}</h2>
          <p>${l('I joined Nanjing Agricultural University in 2025. I’m pursuing a major in agronomy and a minor in computer science and technology.','我是南京农业大学 2025 级本科生，主修农学，辅修计算机科学与技术。')}</p>
          <p>${l('A couple of my projects started with small frustrations in class. I wanted to edit an equation in Word after copying it from my notes. And when a program gave me the wrong answer, I wanted to rewind it and see which line changed a value. That’s how CleanText Studio and CodeTrail got started.','我做的几个开源项目，起点都是上课时碰到的小麻烦。笔记里的公式粘到 Word 里，怎么才能接着改？程序算错了，能不能倒回去看哪一行把变量改了？这两个问题后来变成了 CleanText Studio 和 CodeTrail。')}</p>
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
        <div><h3>${l('Research and collaboration','交流与合作')}</h3>
          <p>${l('I’d love to work with people in embodied AI, autonomous driving and AI agents. How do you keep track of a target through an occlusion? How can one agent check another’s work? If you’re working on questions like these, I’d like to hear from you.','我想认识做具身智能、智能驾驶和 AI 智能体的朋友。目标被挡住以后，怎么认出它？几个智能体一起做研究，怎么互相核对结果？如果你也在琢磨这些问题，欢迎找我聊聊。')}</p></div>
        <div class="contact-links">${external(github,icon('github',19)+'@SiriZhao','button primary')}<a class="text-link" href="#resume">${l('Résumé & contact','简历与联系方式')}${icon('up',16)}</a></div>
      </div>
    </div>
  </section>
  <footer><div class="wrap footer-bar"><a class="brand" href="#home">${mark}Siri Zhao</a>
    ${external(github+'/sirizhao.github.io',l('Site source','网站源码'))}
    <a class="text-link" href="#home">${l('Back to top','回到顶部')}${icon('up',16)}</a></div></footer>`;
}

export function sections(l,zh,prefix) { return work(l)+research(l,prefix)+stack(l)+about(l,prefix); }
