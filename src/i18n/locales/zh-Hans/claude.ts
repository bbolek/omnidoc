/** Claude 面板：时间线、会话选择器、用量表、转录流与终端槽。 */
export default {
  // AgentTimeline
  "agents": "代理",
  "subAgentCountOne": "{{count}} 个子代理",
  "subAgentCountMany": "{{count}} 个子代理",
  "maxConcurrentSubAgents": "最大并发子代理数",
  "upToAtOnce": "最多同时 {{count}} 个",
  "noSubAgentsYet": "暂无子代理",
  "clearLaneFilter": "清除泳道筛选",
  "clearFilter": "清除筛选",
  "mainAgent": "主代理",
  "mainLabel": "主",
  "msgs": "{{count}} 条消息",
  "soloViewMainAgent": "单独查看主代理",
  "runningToolTitle": "正在运行 {{tool}}",

  // ClaudePanel
  "cliNotFoundOnPath": "在 PATH 中未找到 claude",
  "cliInstalled": "✓ 已安装 claude CLI",
  "cliMissing": "未安装 claude CLI",
  "hookServerOn": "Hook 服务运行于 127.0.0.1:{{port}}",
  "hooksActive": "hooks :{{port}}",
  "hooksOff": "hooks 已关闭",
  "noSessionsYet": "暂无 Claude 会话",
  "emptyHintPre": "在任何终端运行 ",
  "emptyHintPost":
    "，此面板就会亮起来：实时转录、子代理线程和花费估算。从上方下拉框选择一个已有会话，或新建一个。",
  "newClaudeTerminal": "新的 claude",

  // ClaudePanelTerminal
  "dragToResize": "拖动调整大小",
  "collapseTerminal": "收起终端",
  "expandTerminal": "展开终端",
  "terminal": "终端",
  "closeTerminal": "关闭终端",
  "openShellIn": "在 {{cwd}} 打开 shell",
  "openShell": "打开 shell",
  "resumeSession": "用这个 Claude 会话继续",
  "noSession": "无会话",
  "termHint": "启动终端以直接与此会话交互。",
  "resumeWithClaude": "用 claude 继续",
  "plainShell": "纯 shell",

  // ContextMeter
  "contextWindowUsage": "上下文窗口用量 (/context)",
  "context": "上下文",
  "freeSpaceLeft": "窗口剩余空间",
  "free": "剩余",
  "contextInput": "输入",
  "contextCached": "缓存",
  "contextOutput": "输出",

  // CostMeter
  "costInput": "输入",
  "costOutput": "输出",
  "costCacheWrite": "缓存写",
  "costCacheRead": "缓存读",
  "modelNotInPricing": "模型不在计价表中",
  "tokensOnly": "仅词元",
  "mainVsSubCost": "主会话与子代理花费对比",
  "tokenMix": "词元构成（堆叠）",
  "liveTailingThis": "正在实时跟踪此会话",
  "live": "实时",

  // LiveTicker
  "stoppedWithError": "因错误停止",
  "runningTool": "正在运行 {{tool}}",
  "forDuration": "已持续 {{duration}}",
  "subAgentOne": "子代理 {{type}}",
  "running": "运行中",
  "subAgentsRunning": "{{count}} 个子代理运行中",
  "thinking": "思考中",
  "idle": "空闲",
  "lastReply": "上次回复 {{time}}",
  "subAgentsActiveTitle": "{{count}} 个子代理活跃",

  // MessageCard
  "subAgent": "子代理",
  "noContent": "（无内容）",
  "imagePlaceholder": "（图片）",
  "thinkingLabel": "思考",
  "words": "{{count}} 词",
  "error": "错误",
  "result": "结果",

  // SessionHeader
  "noSessionSelected": "未选择会话",
  "sessionFallback": "会话 {{id}}",
  "liveTailingTranscript": "正在实时跟踪转录",
  "notTailing": "未在跟踪",
  "branch": "分支：{{branch}}",
  "claudeCodeVersion": "Claude Code {{version}}",
  "copySessionId": "复制会话 ID：{{id}}",

  // SessionPicker
  "chooseSession": "选择 Claude 会话…",
  "pickSession": "选择一个会话",
  "searchSessions": "搜索会话…",
  "newSession": "新建 Claude 会话",
  "noSessionsFound": "未找到会话",

  // TranscriptFeed
  "filterTranscript": "筛选转录…",
  "toggleThinkingBlocks": "显示/隐藏思考块",
  "thinkingToggle": "思考",
  "toggleSubAgentThreads": "显示/隐藏子代理线程",
  "listeningFirstMessage": "正在等待第一条消息…",
  "noEntriesYet": "此会话还没有条目",
  "noEntriesMatchFilter": "没有符合筛选条件的条目",
  "jumpToLatest": "跳到最新",
  "latest": "最新",
  "activeSubAgent": "活跃子代理",
  "startedAt": "开始于 {{time}}",
  "endedAt": "，结束于 {{time}}",
  "msgCount": "{{count}} 条消息",

  // relTime
  "justNow": "刚刚",
  "secondsAgo": "{{count}} 秒前",
  "minutesAgo": "{{count}} 分钟前",
  "hoursAgo": "{{count}} 小时前",
  "daysAgo": "{{count}} 天前",
} as const;


