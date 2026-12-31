// PestMotion opens the research section directly. These four projects open dialogs.
export const github='https://github.com/SiriZhao';
const pages='https://sirizhao.github.io';
export function projects(l) {
  return [
    {
      id:'cleantext',name:'CleanText Studio',version:'v3.5.0',repo:'CleanText-Studio',
      tag:l('Documents','文档转换'),
      tools:['Rust','Tauri 2','React','WebAssembly'],
      summary:l('I take lab notes in Markdown. CleanText turns them into Word files with tables and equations I can still edit.','我用 Markdown 记实验笔记。交报告时，把笔记转成 Word，表格和公式还能接着改。'),
      detail:l('I used to retype equations after exporting my notes. Now I can open the Word file, click a fraction and change its numerator. CleanText also repairs a missing separator in a Markdown table.','以前把笔记转成 Word，我经常得重敲公式。现在点开一个分式就能改分子，粘贴表格时漏掉的分隔线也能自动补上。'),
      points:[
        [l('Working on a report','写报告'),l('I can queue up to 100 files and switch between drafts. Prompt Studio saves my editing instructions. On desktop I can use a cloud model or run one locally with llama.cpp.','一次可以放入 100 份文档，切换文件时各自保留草稿。常用的润色指令可以存进「指令工坊」。桌面版可以接入云端 AI，也可以用 llama.cpp 在本地运行模型。')],
        [l('One parser on two platforms','同一张表格，两种打开方式'),l('The desktop app calls a Rust library through a Python sidecar. A Web Worker runs the same parser as WebAssembly in the browser. Both share a React 19 interface in 12 languages.','桌面版通过 Python 子进程调用 Rust 原生库，网页版把同一个表格解析器编译成 WebAssembly，交给 Web Worker 运行。两端共用一套支持 12 种语言的 React 19 界面。')],
        [l('Other ways to use it','在别处用 CleanText'),l('JingWen exports Word files from WeChat. Anna Edition works inside an AI workspace. For scripts and agents I also built the cts command line and a local MCP server.','在微信里，用「净文」就能导出 Word。Anna 版可以在 AI 工作区整理文件。我还做了 cts 命令行工具和本地 MCP 服务，方便脚本和智能体直接调用。')]
      ],
      links:[[l('Open web app','打开网页版'),pages+'/CleanText-Studio/'],[l('Rust & WASM','解析器设计'),github+'/CleanText-Studio/blob/v3.5.0/docs/architecture/structure-core.md'],[l('CLI & MCP','自动化接口'),github+'/CleanText-Studio/blob/main/docs/AUTOMATION.md']]
    },
    {
      id:'alpha',name:'Alpha Mosaic',version:'v0.8.0',repo:'alpha-mosaic',
      tag:l('AI agents','智能体研究'),
      tools:['Python','MCP','Pydantic','pandas'],
      summary:l('One AI agent runs a backtest. Another checks the costs. They share the same data so I can see why the results differ.','一个智能体跑回测，另一个核对费用。它们用同一份数据做实验，方便我找出结果为什么不同。'),
      detail:l('Would a strategy still beat the index if it couldn’t pick NVIDIA? I ran the same selection rule twice over 2015–2025, changing just the list of eligible stocks.','拿掉英伟达，这套策略还跑得赢指数吗？我用 2015 至 2025 年的数据做了两次回测，第二次把英伟达从候选名单里拿掉。'),
      points:[
        [l('What changed','两次回测的差别'),l('The strategy went from 0.56 percentage points ahead of the S&P 500 Total Return Index to 0.28 points behind it in annualized net return. Both runs covered 2,766 trading days at 15 basis points per side.','相比标普 500 全收益指数，策略的年化净收益率从领先 0.56 个百分点变为落后 0.28 个百分点。两次回测都覆盖 2,766 个交易日，单边成本都是 15 个基点。')],
        [l('Sharing an experiment','接着上次的实验做'),l('I wrote six Agent Skills for running studies, checking inputs and testing new ideas. A run ID lets agents in Codex, Claude Code or OpenCode pick up the same experiment.','我把常用的研究步骤整理成 6 个 Agent Skills。拿到实验编号，就能在 Codex、Claude Code 或 OpenCode 里调出当时的数据、代码版本和成本设置。')],
        [l('Repeating a run','换个条件重跑'),l('Three MCP servers expose 28 tools. The command line and the agents use the same calculation engine. I can change one assumption, queue the experiment and compare its report with the original.','3 个 MCP 服务提供 28 个工具。智能体和命令行共用一套计算程序。我可以改一个条件，把实验放回队列，再对照两份报告。')]
      ],
      links:[[l('NVIDIA backtest','英伟达回测'),pages+'/alpha-mosaic/'+l('','zh/')+'#stress'],[l('Study & data','实验与数据'),github+'/alpha-mosaic/blob/main/docs/reference/nvda-stress.md'],[l('Agent tools','智能体工具'),github+'/alpha-mosaic/blob/v0.8.0/docs/agent-suite.md']]
    },
    {
      id:'codetrail',name:'CodeTrail',version:'v2.2.0',repo:'code-trail',
      tag:l('Programming','编程练习'),
      tools:['TypeScript','React','Web Workers','WASM'],
      summary:l('Run a program, rewind it and see which line changed the answer. CodeTrail also grades written exercises step by step.','写几行代码，拖动进度条，看看哪一行改变了结果。做完模拟卷，还能逐步查看得分。'),
      detail:l('The direct route costs 9. A detour costs just 3. I wanted to see the moment the algorithm discovered that shortcut, so I added a slider to replay the calculation.','学最短路的时候，我想看清程序究竟在哪一步找到了更近的路。于是我在码途里加了一根进度条。拖几下，就能看见距离表里的 9 变成 3。'),
      points:[
        [l('Change the graph','改一条边试试'),l('Python records the variables at each step. Change the weight of an edge, run the algorithm again and compare the two paths.','我用 Python 记录每一步的变量值。改一条边的权重，重新运行，就能对比两次选出的路线。')],
        [l('Run code in the browser','打开浏览器就能写代码'),l('React and Vite load the editor and runtimes as needed. Eight languages run in the browser, including C via xcc-wasm and Python via WebAssembly. Programs run in Web Workers.','我用 React 和 Vite 按需加载编辑器和运行环境。八种语言可以直接在浏览器里跑，包括用 xcc-wasm 编译的 C 和 WebAssembly 版 Python。程序交给 Web Worker 执行。')],
        [l('Study on paper too','在纸上做题'),l('There are 944 lessons, 3,064 exercises and 166 mock exams across 41 subjects. Each language has 18 illustrated guides and a printable workbook. Scan a paper exam to open it online.','41 个科目共有 944 节课、3,064 道练习和 166 套模拟卷。中英文各有 18 篇图解和一份可打印的练习册。扫一下纸质试卷上的二维码，就能在线接着做。')]
      ],
      links:[[l('Open CodeTrail','打开码途'),pages+'/code-trail/?lang='+l('en','zh')],[l('Shortest path lesson','最短路课程'),pages+'/code-trail/?lang='+l('en','zh')+'#/courses/dsa-17'],[l('Illustrated guides','编程图解'),pages+'/code-trail/guides/'+l('en/','')],[l('Workbook (PDF)','练习册（PDF）'),pages+'/code-trail/worksheets/'+l('en','zh')+'.pdf']]
    },
    {
      id:'recallforge',name:'RecallForge Skill',version:'v3.0.0',repo:'recallforge-skill',
      tag:l('AI tutoring','AI 辅导'),
      tools:['Agent Skills','JSON Schema','Python'],
      summary:l('The tutor waits for my answer, shows where I went wrong and brings the idea back in a different question a few lessons later.','AI 先等我答完，再指出哪一步出了错。过几节课，同一个知识点会换个问法再出现。'),
      detail:l('Following a worked example feels easy until I close the book. I built RecallForge to make me work through a new question from memory.','看例题时每一步都懂，合上书却不知道从哪儿下笔。我做了 RecallForge，让 AI 根据我的讲义出一道新题，等我独立做完再讲解。'),
      points:[
        [l('One lesson at a time','每次学一小节'),l('The tutor maps out my notes, explains one topic and asks an original question. It awards partial credit and marks the first step where my reasoning went off track.','它先梳理讲义里的知识点，讲一小节，出一道原创题。多步题可以分步给分，答完能看出思路从哪里开始跑偏。')],
        [l('Continuing a lesson','下次接着学'),l('A button click and a typed answer produce the same kind of record. I use JSON Schema to describe progress, mistakes and review dates across sessions.','点选答案和直接打字都会留下相同格式的答题记录。用 JSON Schema 记下进度、错题和复习时间，换个会话也能接着学。')],
        [l('Across platforms','在不同平台上使用'),l('I validated compatibility across platforms and adapted the tutor to several models. I evaluated its teaching with 12 original scenarios and 15 criteria, including grading and how well it resumes a lesson.','我完成了多平台兼容性验证和跨模型适配，用 12 个原创场景、15 项标准评估教学效果，包括分步评分和恢复学习进度的表现。')]
      ],
      links:[[l('Download v3.0.0','下载 v3.0.0'),github+'/recallforge-skill/releases/tag/v3.0.0'],[l('State schema','学习记录格式'),github+'/recallforge-skill/blob/main/schemas/learning_state.schema.json'],[l('Evaluation','评测方法'),github+'/recallforge-skill/blob/main/docs/teaching-evaluation'+l('','.zh-CN')+'.md']]
    }
  ];
}

export function toolkit(l) {
  return [
    ['eye',l('Computer vision','计算机视觉'),'OpenCV|YOLO|Kalman|IMM|Mahalanobis|IDF1',l('I replay crossings to spot identity swaps and measure how far each forecast lands from the observed position.','对照录像检查两只虫子交错时有没有认错目标，测量预测位置和实际位置的距离。'),'research'],
    ['chip',l('Edge computing','边缘计算'),'K230|CanMV|Jetson Orin NX|ARM64 Linux|USB|RTSP|NVDEC|TensorRT|CUDA Graphs',l('I bring two camera feeds into the Jetson and time decoding and inference separately.','在 Jetson 上接收两路视频，分别测量解码和模型推理的耗时。'),'research'],
    ['orbit',l('Robotics','机器人'),'ROS 2 Jazzy|DDS|Gazebo Harmonic|EKF|SLAM Toolbox|Nav2|AMCL|A*',l('I map a simulated field in Gazebo, localize the robot and test how it gets around obstacles between crop rows.','在 Gazebo 里给机器人建图、定位，测试它能不能沿着作物行绕开障碍。'),'research'],
    ['code',l('Languages','编程语言'),'Python|C|JavaScript|TypeScript|SQL',l('I record each step of an algorithm in CodeTrail so students can compare implementations.','在码途里记下算法每一步的变量值，方便回看和比较不同写法。'),'codetrail'],
    ['nodes',l('AI agents','AI 智能体'),'Agent Skills|MCP|Pydantic|JSON Schema|SQLite',l('Agents can pick up an existing backtest in Alpha Mosaic or resume a lesson in RecallForge.','让几个智能体接着同一次回测往下做，也让 AI 助教记得上次讲到了哪里。'),'alpha'],
    ['spark',l('AI applications','AI 应用'),'LLM APIs|llama.cpp|GGUF',l('In CleanText, I compare edits from local and cloud models against the original text.','在 CleanText 里接入本地和云端模型，逐处对照润色前后的文字。'),'cleantext'],
    ['layer',l('Software systems','软件系统'),'React 19|Vite|Tauri 2|Rust|FastAPI|Web Workers|WebAssembly',l('I compile one Rust parser for a desktop app and a browser worker.','把同一套 Rust 代码分别编译给桌面版和浏览器用。'),'cleantext'],
    ['file',l('Document formats','文档格式'),'Markdown AST|OOXML|DOCX|OMML|LaTeX|OCR',l('I convert lab notes to Word while keeping tables and equations editable.','把笔记转成 Word，保留表格和能继续编辑的公式。'),'cleantext'],
    ['graph',l('Data & research','数据与研究'),'NumPy|pandas|OpenBB|QuantStats|PyPortfolioOpt',l('I match 10-K filings to market data by publication date and compare turnover, drawdowns and returns.','按发布日期把 10-K 年报和行情对齐，比较换手率、回撤和收益。'),'alpha'],
    ['lock',l('Code protection','代码保护'),l('JavaScript minification|Identifier mangling|SHA-256|Exploring code encryption','JavaScript 压缩|标识符混淆|SHA-256|探索代码加密'),l('I check that CodeTrail grades answers the same way after its build renames internal identifiers. I publish download checksums and study code encryption and key management for offline apps.','码途发布时会混淆内部变量名。我会对照混淆前后的评分结果，给下载包附上校验值，也在学习离线应用的代码加密和密钥管理。'),'codetrail'],
    ['terminal',l('Testing & delivery','测试与交付'),'Git|GitHub Actions|Docker|pytest|Vitest|Playwright|Ruff|Pyright|PowerShell',l('I use shell and PowerShell scripts to run regression tests, check browser interactions and package releases across platforms.','用 Shell 和 PowerShell 跑回归测试，检查浏览器里的交互，在不同系统上打包发布。'),'codetrail']
  ];
}
