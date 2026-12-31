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
      detail:l('A fraction should still be a fraction after a trip through Word. I test the conversion by opening the exported file and editing its numerator.','把实验笔记转成 Word 以后，我还想接着改公式。每次试新版本，我都会打开导出的文件，挑个分式改改分子。'),
      points:[
        [l('One parser, two runtimes','同一套解析器，两种运行环境'),l('The desktop app calls a native Rust library through a Python sidecar. A Web Worker runs the same parser as WebAssembly in the browser.','桌面端通过 Python 辅助进程调用原生 Rust 库，网页端在 Web Worker 里运行相同解析器的 WebAssembly 版本。')],
        [l('Document structure','文档结构'),l('Markdown and Word equations share a document tree that keeps fractions and exponents editable. For v3.5.1, I’m working on keeping measurements in line with the surrounding text.','引擎把 Markdown 和 Word 公式解析成同一种文档树，分数和指数都能接着改。我正在为 v3.5.1 改进一个细节，让测量值和前后的文字排在一起。')],
        [l('From UI to automation','从界面到自动化'),l('React 19 provides the interface in 12 languages. Tauri 2 talks to Python over JSON Lines. The cts CLI and local MCP server expose the same conversion engine.','React 19 提供 12 种语言的界面。Tauri 2 使用 JSON Lines 与 Python 通信，cts 命令行和本地 MCP 服务复用同一转换引擎。')]
      ],
      links:[[l('Open web app','打开网页版'),pages+'/CleanText-Studio/'],[l('Rust & WASM','解析器设计'),github+'/CleanText-Studio/blob/v3.5.0/docs/architecture/structure-core.md'],[l('CLI & MCP','自动化接口'),github+'/CleanText-Studio/blob/main/docs/AUTOMATION.md']]
    },
    {
      id:'codetrail',name:'CodeTrail',version:'v2.2.0',repo:'code-trail',
      tag:l('Developer education','编程教育'),
      tools:['TypeScript','React','Web Workers','WASM'],
      summary:l('A bilingual programming workspace to run code, step through algorithms and practice for exams.','中英双语编程练习平台。写几行代码，看算法一步步运行，考前再做套模拟卷。'),
      detail:l('When a shortest path changes from 9 to 3, I want to know which line changed it. CodeTrail records intermediate states and lets the learner replay them.','从 0 到 1 的最短距离从 9 变成了 3，究竟是哪一行代码改写了答案？在码途里，我可以沿着运行记录退回那一步。'),
      points:[
        [l('Algorithm traces','算法轨迹'),l('Python records the state after each step. Change the weights, run the algorithm again and compare the new path against the original.','Python 记录每一步的状态。修改边权后重新运行，就能对比两条路径是如何产生的。')],
        [l('In-browser execution','浏览器执行'),l('React and Vite load editors and language runtimes on demand. Eight languages run in the browser, including C via xcc-wasm and Python via CPython compiled to WebAssembly.','React 与 Vite 按需加载编辑器及语言运行时。八种语言能在浏览器里执行，其中 C 使用 xcc-wasm，Python 使用编译到 WebAssembly 的 CPython。')],
        [l('From screen to paper','从屏幕到纸笔'),l('The 41 subjects include 944 lessons, 3,064 exercises and 166 mock exams. I added 18 illustrated guides in each language and a printable workbook for students who like to work problems out by hand.','41 个科目里共有 944 节课、3,064 道练习和 166 套模拟卷。考虑到有人喜欢在纸上演算，这次我为中英文各写了 18 篇图解，还做了一本可打印的练习册。')]
      ],
      links:[[l('Try CodeTrail','打开码途'),pages+'/code-trail/?lang='+l('en','zh')],[l('Shortest path lesson','最短路径课程'),pages+'/code-trail/?lang='+l('en','zh')+'#/courses/dsa-17'],[l('Illustrated guides','编程图解'),pages+'/code-trail/guides/'+l('en/','')],[l('Workbook (PDF)','练习册（PDF）'),pages+'/code-trail/worksheets/'+l('en','zh')+'.pdf']]
    },
    {
      id:'alpha',name:'Alpha Mosaic',version:'v0.8.0',repo:'alpha-mosaic',
      tag:l('Agent systems','智能体系统'),
      tools:['Python','MCP','Pydantic','pandas'],
      summary:l('A research workspace where AI agents compare investment hypotheses on the same historical data.','让多个智能体用同一份历史数据，检验不同的投资假设。'),
      detail:l('How much of a strategy’s lead came from NVIDIA? I ran the same selection rule twice over 2015–2025, keeping the S&P 500 Total Return Index as the benchmark. Then I looked at which decisions made the difference.','策略跑赢指数，有多少功劳算在英伟达头上？我用同一套规则重跑了两遍 2015 至 2025 年的回测，基准都用标普 500 全收益指数，再逐项看哪些选股决定拉开了差距。'),
      points:[
        [l('One stock, two runs','一只股票的影响'),l('With NVIDIA eligible for direct selection, annualized net returns came in 0.56 percentage points above the index. Excluding it from the picks put the strategy 0.28 points below. Both runs span 2,766 trading days at 15 basis points per side.','把英伟达放在候选名单里，策略的年化净收益比指数高 0.56 个百分点。把它从名单中划掉，策略反而落后 0.28 个百分点。两次回测都覆盖 2,766 个交易日，单边成本为 15 个基点。')],
        [l('Six Agent Skills','6 个 Agent Skills'),l('Codex, Claude Code and OpenCode can share a study by its run ID. One agent can run the backtest while another checks the data, code version and costs that went into it.','在 Codex、Claude Code 和 OpenCode 之间传递一次运行的编号，就能接着做研究。一个智能体跑回测，另一个核对这次用的数据、代码版本和交易成本。')],
        [l('Three MCP servers','3 个 MCP 服务'),l('The 28 tools cover research, evidence checks and experiments. The CLI and MCP servers share a calculation engine. I can save an experiment plan, run it locally and trace the report back to the original inputs.','28 个工具分管研究、证据核验和实验。命令行与 MCP 服务共用一套计算引擎。我可以保存一份实验方案，交给本地队列运行，再从报告追溯到原始输入。')]
      ],
      links:[[l('NVIDIA backtest','英伟达回测'),pages+'/alpha-mosaic/'+l('','zh/')+'#stress'],[l('Study & data','实验与数据'),github+'/alpha-mosaic/blob/main/docs/reference/nvda-stress.md'],[l('Agent suite','智能体工具'),github+'/alpha-mosaic/blob/v0.8.0/docs/agent-suite.md']]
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
        [l('Teaching across models','跨模型教学'),l('I adapted the tutor to several models, validated it across platforms and evaluated its teaching with 12 original scenarios and 15 criteria. Replaying the answers lets me compare scoring and session recovery.','我完成了多平台兼容性验证和跨模型适配，用 12 个原创教学场景和 15 项标准评估教学效果。回放同一组答题记录，就能比较不同模型的评分和续学表现。')]
      ],
      links:[[l('Download v3.0.0','下载 v3.0.0'),github+'/recallforge-skill/releases/tag/v3.0.0'],[l('State schema','状态定义'),github+'/recallforge-skill/blob/main/schemas/learning_state.schema.json'],[l('Evaluation','评估方法'),github+'/recallforge-skill/blob/main/docs/teaching-evaluation'+l('','.zh-CN')+'.md']]
    }
  ];
}

export function toolkit(l) {
  return [
    ['code',l('Languages','编程语言'),'Python|C|JavaScript|TypeScript|SQL',l('CodeTrail records algorithm states in Python and compares outputs from programs in different languages.','CodeTrail 用 Python 记录算法状态，对照不同语言程序的输出。'),'codetrail'],
    ['spark',l('AI applications','AI 应用'),'LLM APIs|llama.cpp|GGUF',l('In CleanText Studio I compare edits from local and cloud models with the original draft, then keep the changes I need.','在 CleanText Studio 中，我把本地与云端模型的修改和原文逐一对照，按需采纳。'),'cleantext'],
    ['nodes',l('AI agents','AI 智能体'),'Agent Skills|MCP|Pydantic|JSON Schema|SQLite',l('Alpha Mosaic shares a research snapshot across agents. RecallForge uses a versioned schema to restore study sessions.','Alpha Mosaic 让智能体共享研究快照。RecallForge 通过带版本的状态定义恢复学习会话。'),'alpha'],
    ['eye',l('Computer vision','计算机视觉'),'OpenCV|YOLO|Kalman|IMM|Mahalanobis|IDF1',l('I replay close encounters, check where tracks swap identities and compare forecasts against the next few frames.','我回放目标交错的片段，找到编号对调的那一帧，再用后续画面检查预测误差。'),'research'],
    ['chip',l('Edge computing','边缘计算'),'K230|CanMV|Jetson Orin NX|ARM64 Linux|USB|RTSP|NVDEC|TensorRT|CUDA Graphs',l('I trace two H.264 feeds through hardware decoding, then batch a full frame and a crop for inference on the Jetson.','我逐帧查看两路 H.264 视频的硬件解码耗时，再把同一帧的全图和局部放在一起，送到 Jetson 上做推理。'),'research'],
    ['orbit',l('Robotics','机器人'),'ROS 2 Jazzy|DDS|Gazebo Harmonic|EKF|SLAM Toolbox|Nav2|AMCL|A*',l('I measure the age of a forecast when it reaches a ROS 2 subscriber. In simulation, our team studies navigation and replanning between crop rows.','我测量预测消息到达 ROS 2 订阅端时已经过了多久。团队也在仿真中研究作物行间巡检与路径重规划。'),'research'],
    ['layer',l('Software systems','软件系统'),'React 19|Vite|Tauri 2|Rust|FastAPI|Web Workers|WebAssembly',l('One Rust table parser serves a native desktop app and browser workers, reducing differences between the two exports.','原生桌面端与浏览器工作线程共用 Rust 表格解析器，减少两端导出差异。'),'cleantext'],
    ['file',l('Document formats','文档格式'),'Markdown AST|OOXML|DOCX|OMML|LaTeX|OCR',l('For a round-trip test, I import a DOCX file, export it and check whether I can still edit a fraction’s numerator.','做往返转换测试时，我导入并重新导出 DOCX，再检查分式中的分子能否单独编辑。'),'cleantext'],
    ['graph',l('Data & research','数据与研究'),'NumPy|pandas|OpenBB|QuantStats|PyPortfolioOpt',l('I align 10-K filings with market data by publication date, then compare turnover, drawdowns and returns across historical windows.','我按公告日期对齐 10-K 年报与行情数据，在历史窗口中比较换手、回撤和收益。'),'alpha'],
    ['lock',l('Code protection','代码保护'),l('JavaScript minification|Identifier mangling|SHA-256|Exploring code encryption','JavaScript 压缩|标识符混淆|SHA-256|探索代码加密'),l('I compare grading results before and after CodeTrail’s production build and publish checksums for downloads. I’m exploring code encryption and key management for offline apps.','码途发布前，我会对照代码混淆前后的评分结果，并为下载包生成校验值。我也在学习离线应用中的代码加密与密钥管理。'),'codetrail'],
    ['terminal',l('Testing & delivery','测试与交付'),'Git|GitHub Actions|Docker|pytest|Vitest|Playwright|Ruff|Pyright|PowerShell',l('Shell scripts and CI combine static checks, regression tests, browser runs and cross-platform release builds.','脚本和持续集成串联静态检查、回归测试、浏览器验证与跨平台构建。'),'codetrail']
  ];
}
