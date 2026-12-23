// The public repositories and README are the sources for these descriptions.
// Keep study results pinned to the release that published them.
export const github='https://github.com/SiriZhao';
const pages='https://sirizhao.github.io';
export function projects(l) {
  return [
    {
      id:'cleantext', name:'CleanText Studio', version:'v3.5.0', repo:'CleanText-Studio',
      tag:l('Document engineering','文档工程'),
      tools:['Rust','Tauri 2','React','WebAssembly'],
      summary:l('A local-first editor that turns Markdown into Word documents with editable equations and tables.','把 Markdown 转成 Word，保留可编辑的公式和表格。清理与转换都在本地运行。'),
      detail:l('A fraction should still be a fraction after a trip through Word. I test the conversion by opening the exported file and editing its numerator.','一条分式经过 Word 往返转换后，分子还能单独修改吗？我会重新打开导出的文件，直接编辑分子来验证。'),
      points:[
        [l('One parser, two runtimes','同一套解析器，两种运行环境'),l('The desktop app calls a native Rust library through a Python sidecar. A Web Worker runs the same parser as WebAssembly in the browser.','桌面端通过 Python 辅助进程调用原生 Rust 库，网页端在 Web Worker 里运行相同解析器的 WebAssembly 版本。')],
        [l('Document structure','文档结构'),l('The engine maps Markdown and supported Word equations into a shared document tree. Tables keep their rows and columns. Unsupported expressions fall back to text with a warning.','引擎把 Markdown 和支持的 Word 公式映射到统一的文档树，保留表格行列结构。遇到不支持的表达式会提示并回退成文本。')],
        [l('From UI to automation','从界面到自动化'),l('React 19 provides the interface in 12 languages. Tauri 2 talks to Python over JSON Lines. The cts CLI and local MCP server expose the same conversion engine.','React 19 提供 12 种语言的界面。Tauri 2 使用 JSON Lines 与 Python 通信，cts 命令行和本地 MCP 服务复用同一转换引擎。')]
      ],
      links:[[l('Open web app','打开网页版'),pages+'/CleanText-Studio/'],[l('Rust & WASM','解析器设计'),github+'/CleanText-Studio/blob/main/docs/architecture/structure-core.md'],[l('CLI & MCP','自动化接口'),github+'/CleanText-Studio/blob/main/docs/AUTOMATION.md']]
    },
    {
      id:'codetrail',name:'CodeTrail',version:'v2.1.0',repo:'code-trail',
      tag:l('Developer education','编程教育'),
      tools:['TypeScript','React','Web Workers','WASM'],
      summary:l('A bilingual programming workspace to run code, step through algorithms and practice for exams.','中英双语编程练习平台。在线运行代码、逐步查看算法，再用模拟卷检验理解。'),
      detail:l('When a shortest path changes from 9 to 3, I want to know which line changed it. CodeTrail records intermediate states and lets the learner replay them.','一条最短路径的代价从 9 变成 3，究竟是哪一行代码改变了答案？CodeTrail 记录中间状态，让学习者逐步回放。'),
      points:[
        [l('Algorithm traces','算法轨迹'),l('Python records the state after each step. Change the weights, run the algorithm again and compare the new path against the original.','Python 记录每一步的状态。修改边权后重新运行，就能对比两条路径是如何产生的。')],
        [l('In-browser execution','浏览器执行'),l('React and Vite load editors and language runtimes on demand. Eight languages run in the browser, including C via xcc-wasm and Python via CPython compiled to WebAssembly.','React 与 Vite 按需加载编辑器及语言运行时。八种语言能在浏览器里执行，其中 C 使用 xcc-wasm，Python 使用编译到 WebAssembly 的 CPython。')],
        [l('Practice at scale','练习与评测'),l('The v2.1.0 catalog covers 41 subjects, 944 lessons, 3,064 exercises and 166 mock exams. Written problems award partial credit for individual steps.','v2.1.0 收录 41 门课、944 章课程、3,064 道练习和 166 套模拟卷。笔试题按步骤给分，便于定位具体失误。')]
      ],
      links:[[l('Try CodeTrail','打开码途'),pages+'/code-trail/?lang='+l('en','zh')],[l('Shortest path lesson','最短路径课程'),pages+'/code-trail/?lang='+l('en','zh')+'#/courses/dsa-17'],[l('Runtime design','运行时设计'),github+'/code-trail/blob/v2.1.0/docs/runtime.md']]
    },
    {
      id:'alpha',name:'Alpha Mosaic',version:'v0.6.0',repo:'alpha-mosaic',
      tag:l('Agent systems','智能体系统'),
      tools:['Python','MCP','Pydantic','pandas'],
      summary:l('A research workspace where AI agents compare investment hypotheses on the same historical data.','让多个 AI 智能体基于同一份历史数据，对比不同的投资研究假设。'),
      detail:l('If a stock drops from tenth to eleventh place, what changes if it stays in the portfolio? I replayed the same historical windows with and without a rank buffer.','如果一只股票从第十名掉到第十一名，继续持有会怎样？我在相同的历史窗口里对比了有无排名缓冲的两套规则。'),
      points:[
        [l('Shared application layer','共享应用层'),l('Codex, Claude Code and OpenCode use one Agent Skill and ten local MCP tools. The CLI and MCP server call the same ApplicationService.','Codex、Claude Code 和 OpenCode 共用一个 Agent Skill 与十个本地 MCP 工具。命令行和 MCP 服务调用相同的 ApplicationService。')],
        [l('Point-in-time inputs','按披露时间对齐'),l('Annual reports enter the data set by filing date. Paired runs hold the universe, start date and costs constant while one selection rule changes.','年报按实际披露日期进入数据集。两次回放保持股票池、起点和成本一致，每次只改变一条筛选规则。')],
        [l('Research records','研究记录'),l('The research_note and research_recall tools store and retrieve hypotheses, evidence and counterexamples. The historical comparisons do not place orders.','research_note 和 research_recall 用于保存与检索假设、证据和反例。历史对照研究不会发送交易指令。')]
      ],
      links:[[l('Compare scenarios','对照实验'),pages+'/alpha-mosaic/#selection'],[l('Study & data','研究与数据'),github+'/alpha-mosaic/blob/v0.6.0/docs/reference/selection-study.md'],[l('Architecture','系统架构'),github+'/alpha-mosaic/blob/v0.6.0/ARCHITECTURE.md']]
    },
    {
      id:'recallforge',name:'RecallForge Skill',version:'v3.0.0',repo:'recallforge-skill',
      tag:l('AI learning','AI 学习'),
      tools:['Agent Skills','JSON Schema','Python'],
      summary:l('An AI tutor that asks one question at a time, gives partial credit and brings missed steps back for review.','一次只问一道题，按步骤评分，再把答错的知识点带回下一次复习。'),
      detail:l('I can follow an example today and get stuck on a new question tomorrow. RecallForge keeps track of the exact step that went wrong and asks about it again.','今天能看懂例题，明天换一道题却可能卡住。RecallForge 记录出错的具体步骤，之后换一道题再检验一次。'),
      points:[
        [l('Teaching loop','教学循环'),l('A course map organizes the material. Original practice stays separate from past exams. The tutor waits for an answer before explaining the first mistake.','知识地图整理课程内容。原创练习与历年试题分开管理，导师等学习者提交答案，再讲解第一个失误。')],
        [l('Portable learning state','可迁移的学习状态'),l('Host adapters normalize responses from native controls or plain text. A JSON Schema describes progress, mistakes and the review schedule for the next session.','宿主适配层把原生控件或文本输入转换成统一事件。JSON Schema 定义进度、错题和复习计划，便于跨会话恢复。')],
        [l('Replay tests','事件回放测试'),l('Event replay checks scoring and recovery. The evaluation design includes 12 original scenarios and 15 criteria covering explanations, feedback and exercise design.','通过事件回放检查评分与会话恢复。评估设计包含 12 个原创场景和 15 项标准，覆盖讲解、反馈与练习设计。')]
      ],
      links:[[l('Download v3.0.0','下载 v3.0.0'),github+'/recallforge-skill/releases/tag/v3.0.0'],[l('State schema','状态定义'),github+'/recallforge-skill/blob/main/schemas/learning_state.schema.json'],[l('Evaluation','评估方法'),github+'/recallforge-skill/blob/main/docs/teaching-evaluation.md']]
    }
  ];
}

export function toolkit(l) {
  return [
    ['code',l('Languages','编程语言'),'Python|C|JavaScript|TypeScript|SQL',l('CodeTrail records algorithm states in Python and compares outputs from programs in different languages.','CodeTrail 用 Python 记录算法状态，对照不同语言程序的输出。'),'codetrail'],
    ['spark',l('AI applications','AI 应用'),'LLM APIs|llama.cpp|GGUF',l('In CleanText Studio I compare edits from local and cloud models with the original draft, then keep the changes I need.','在 CleanText Studio 中，我把本地与云端模型的修改和原文逐一对照，按需采纳。'),'cleantext'],
    ['nodes',l('AI agents','AI 智能体'),'Agent Skills|MCP|Pydantic|JSON Schema|SQLite',l('Alpha Mosaic shares a research snapshot across agents. RecallForge uses a versioned schema to restore study sessions.','Alpha Mosaic 让智能体共享研究快照。RecallForge 通过带版本的状态定义恢复学习会话。'),'alpha'],
    ['eye',l('Computer vision','计算机视觉'),'OpenCV|YOLO|Kalman|IMM|Mahalanobis',l('I replay a sequence at several forecast horizons, tracking identity switches, position errors and interval coverage.','我用同一段序列回放多个预测时长，检查身份切换、位置误差与预测区间覆盖率。'),'research'],
    ['chip',l('Edge computing','边缘计算'),'K230|CanMV|Jetson Orin NX|ARM64 Linux|UART|RTSP|GStreamer|CUDA|TensorRT',l('K230 observations enter the host workbench. On Jetson I study how capture, transport and inference each contribute to frame age.','K230 的观测数据进入主机工作台。在 Jetson 上，我研究采集、传输和推理各环节对帧龄的影响。'),'research'],
    ['orbit',l('Robotics','机器人'),'ROS 2 Jazzy|Gazebo Harmonic|EKF|SLAM Toolbox|Nav2|AMCL|A*',l('In simulation, our team fuses wheel odometry with IMU readings, builds a map and localizes the robot for navigation.','在仿真中，团队融合轮式里程计与 IMU 数据，构建地图，再定位并导航。'),'research'],
    ['layer',l('Software systems','软件系统'),'React 19|Vite|Tauri 2|Rust|FastAPI|Web Workers|WebAssembly',l('One Rust table parser serves a native desktop app and browser workers, reducing differences between the two exports.','原生桌面端与浏览器工作线程共用 Rust 表格解析器，减少两端导出差异。'),'cleantext'],
    ['file',l('Document formats','文档格式'),'Markdown AST|OOXML|DOCX|OMML|LaTeX|OCR',l('For a round-trip test, I import a DOCX file, export it and check whether I can still edit a fraction’s numerator.','做往返转换测试时，我导入并重新导出 DOCX，再检查分式中的分子能否单独编辑。'),'cleantext'],
    ['graph',l('Data & research','数据与研究'),'NumPy|pandas|OpenBB|QuantStats|PyPortfolioOpt',l('I align 10-K filings with market data by publication date, then compare turnover, drawdowns and returns across historical windows.','我按公告日期对齐 10-K 年报与行情数据，在历史窗口中比较换手、回撤和收益。'),'alpha'],
    ['terminal',l('Testing & delivery','测试与交付'),'Git|GitHub Actions|Docker|pytest|Vitest|Playwright|Ruff|Pyright|PowerShell',l('Shell scripts and CI combine static checks, regression tests, browser runs and cross-platform release builds.','脚本和持续集成串联静态检查、回归测试、浏览器验证与跨平台构建。'),'codetrail']
  ];
}
