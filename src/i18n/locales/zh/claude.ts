/** Claude 面板：时间线、会话选择器、用量表、转录流与终端槽。 */
export default {
  // AgentTimeline
  "claude.agents": "代理",
  "claude.subAgentCountOne": "{{count}} 个子代理",
  "claude.subAgentCountMany": "{{count}} 个子代理",
  "claude.maxConcurrentSubAgents": "最大并发子代理数",
  "claude.upToAtOnce": "最多同时 {{count}} 个",
  "claude.noSubAgentsYet": "暂无子代理",
  "claude.clearLaneFilter": "清除泳道筛选",
  "claude.clearFilter": "清除筛选",
  "claude.mainAgent": "主代理",
  "claude.mainLabel": "主",
  "claude.msgs": "{{count}} 条消息",
  "claude.soloViewMainAgent": "单独查看主代理",
  "claude.runningToolTitle": "正在运行 {{tool}}",

  // ClaudePanel
  "claude.cliNotFoundOnPath": "在 PATH 中未找到 claude",
  "claude.cliInstalled": "✓ 已安装 claude CLI",
  "claude.cliMissing": "未安装 claude CLI",
  "claude.hookServerOn": "Hook 服务运行于 127.0.0.1:{{port}}",
  "claude.hooksActive": "hooks :{{port}}",
  "claude.hooksOff": "hooks 已关闭",
  "claude.noSessionsYet": "暂无 Claude 会话",
  "claude.emptyHintPre": "在任何终端运行 ",
  "claude.emptyHintPost":
    "，此面板就会亮起来：实时转录、子代理线程和花费估算。从上方下拉框选择一个已有会话，或新建一个。",
  "claude.newClaudeTerminal": "新的 claude",

  // ClaudePanelTerminal
  "claude.dragToResize": "拖动调整大小",
  "claude.collapseTerminal": "收起终端",
  "claude.expandTerminal": "展开终端",
  "claude.terminal": "终端",
  "claude.closeTerminal": "关闭终端",
  "claude.openShellIn": "在 {{cwd}} 打开 shell",
  "claude.openShell": "打开 shell",
  "claude.resumeSession": "用这个 Claude 会话继续",
  "claude.noSession": "无会话",
  "claude.termHint": "启动终端以直接与此会话交互。",
  "claude.resumeWithClaude": "用 claude 继续",
  "claude.plainShell": "纯 shell",

  // ContextMeter
  "claude.contextWindowUsage": "上下文窗口用量 (/context)",
  "claude.context": "上下文",
  "claude.freeSpaceLeft": "窗口剩余空间",
  "claude.free": "剩余",
  "claude.contextInput": "输入",
  "claude.contextCached": "缓存",
  "claude.contextOutput": "输出",

  // CostMeter
  "claude.costInput": "输入",
  "claude.costOutput": "输出",
  "claude.costCacheWrite": "缓存写",
  "claude.costCacheRead": "缓存读",
  "claude.modelNotInPricing": "模型不在计价表中",
  "claude.tokensOnly": "仅令牌",
  "claude.mainVsSubCost": "主会话与子代理花费对比",
  "claude.tokenMix": "令牌构成（堆叠）",
  "claude.liveTailingThis": "正在实时跟踪此会话",
  "claude.live": "实时",

  // LiveTicker
  "claude.stoppedWithError": "因错误停止",
  "claude.runningTool": "正在运行 {{tool}}",
  "claude.forDuration": "已持续 {{duration}}",
  "claude.subAgentOne": "子代理 {{type}}",
  "claude.running": "运行中",
  "claude.subAgentsRunning": "{{count}} 个子代理运行中",
  "claude.thinking": "思考中",
  "claude.idle": "空闲",
  "claude.lastReply": "上次回复 {{time}}",
  "claude.subAgentsActiveTitle": "{{count}} 个子代理活跃",

  // MessageCard
  "claude.subAgent": "子代理",
  "claude.noContent": "（无内容）",
  "claude.imagePlaceholder": "（图片）",
  "claude.thinkingLabel": "思考",
  "claude.words": "{{count}} 词",
  "claude.error": "错误",
  "claude.result": "结果",

  // SessionHeader
  "claude.noSessionSelected": "未选择会话",
  "claude.sessionFallback": "会话 {{id}}",
  "claude.liveTailingTranscript": "正在实时跟踪转录",
  "claude.notTailing": "未在跟踪",
  "claude.branch": "分支：{{branch}}",
  "claude.claudeCodeVersion": "Claude Code {{version}}",
  "claude.copySessionId": "复制会话 ID：{{id}}",

  // SessionPicker
  "claude.chooseSession": "选择 Claude 会话…",
  "claude.pickSession": "选择一个会话",
  "claude.searchSessions": "搜索会话…",
  "claude.newSession": "新建 Claude 会话",
  "claude.noSessionsFound": "未找到会话",

  // TranscriptFeed
  "claude.filterTranscript": "筛选转录…",
  "claude.toggleThinkingBlocks": "显示/隐藏思考块",
  "claude.thinkingToggle": "思考",
  "claude.toggleSubAgentThreads": "显示/隐藏子代理线程",
  "claude.listeningFirstMessage": "正在等待第一条消息…",
  "claude.noEntriesYet": "此会话还没有条目",
  "claude.noEntriesMatchFilter": "没有符合筛选条件的条目",
  "claude.jumpToLatest": "跳到最新",
  "claude.latest": "最新",
  "claude.activeSubAgent": "活跃子代理",
  "claude.startedAt": "开始于 {{time}}",
  "claude.endedAt": "，结束于 {{time}}",
  "claude.msgCount": "{{count}} 条消息",

  // relTime
  "claude.justNow": "刚刚",
  "claude.secondsAgo": "{{count}} 秒前",
  "claude.minutesAgo": "{{count}} 分钟前",
  "claude.hoursAgo": "{{count}} 小时前",
  "claude.daysAgo": "{{count}} 天前",
} as Record<string, string>;
