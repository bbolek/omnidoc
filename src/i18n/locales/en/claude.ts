/** Claude panel: timeline, picker, meters, transcript and terminal slot. */
export default {
  // AgentTimeline
  "claude.agents": "agents",
  "claude.subAgentCountOne": "{{count}} sub-agent",
  "claude.subAgentCountMany": "{{count}} sub-agents",
  "claude.maxConcurrentSubAgents": "Max concurrent sub-agents",
  "claude.upToAtOnce": "up to {{count}} at once",
  "claude.noSubAgentsYet": "no sub-agents yet",
  "claude.clearLaneFilter": "Clear lane filter",
  "claude.clearFilter": "clear filter",
  "claude.mainAgent": "main agent",
  "claude.mainLabel": "main",
  "claude.msgs": "{{count}} msgs",
  "claude.soloViewMainAgent": "Solo-view the main agent",
  "claude.runningToolTitle": "Running {{tool}}",

  // ClaudePanel
  "claude.cliNotFoundOnPath": "claude not found on PATH",
  "claude.cliInstalled": "✓ claude CLI",
  "claude.cliMissing": "no claude CLI",
  "claude.hookServerOn": "Hook server on 127.0.0.1:{{port}}",
  "claude.hooksActive": "hooks :{{port}}",
  "claude.hooksOff": "hooks off",
  "claude.noSessionsYet": "No Claude sessions yet",
  "claude.emptyHintPre": "Run ",
  "claude.emptyHintPost":
    " in any terminal and this panel will light up with live transcripts, sub-agent threads, and cost estimates. Pick an existing session from the dropdown above, or start a new one.",
  "claude.newClaudeTerminal": "new claude",

  // ClaudePanelTerminal
  "claude.dragToResize": "Drag to resize",
  "claude.collapseTerminal": "Collapse terminal",
  "claude.expandTerminal": "Expand terminal",
  "claude.terminal": "Terminal",
  "claude.closeTerminal": "Close terminal",
  "claude.openShellIn": "Open shell in {{cwd}}",
  "claude.openShell": "Open shell",
  "claude.resumeSession": "Resume this Claude session",
  "claude.noSession": "No session",
  "claude.termHint": "Start a terminal to interact with this session directly.",
  "claude.resumeWithClaude": "Resume with claude",
  "claude.plainShell": "Plain shell",

  // ContextMeter
  "claude.contextWindowUsage": "Context window usage (/context)",
  "claude.context": "context",
  "claude.freeSpaceLeft": "Free space left in window",
  "claude.free": "free",
  "claude.contextInput": "input",
  "claude.contextCached": "cached",
  "claude.contextOutput": "output",

  // CostMeter
  "claude.costInput": "Input",
  "claude.costOutput": "Output",
  "claude.costCacheWrite": "Cache+",
  "claude.costCacheRead": "Cache↻",
  "claude.modelNotInPricing": "Model not in pricing table",
  "claude.tokensOnly": "tokens only",
  "claude.mainVsSubCost": "Main vs sub-agent cost",
  "claude.tokenMix": "Token mix (stacked)",
  "claude.liveTailingThis": "Live-tailing this session",
  "claude.live": "live",

  // LiveTicker
  "claude.stoppedWithError": "stopped with error",
  "claude.runningTool": "running {{tool}}",
  "claude.forDuration": "for {{duration}}",
  "claude.subAgentOne": "sub-agent {{type}}",
  "claude.running": "running",
  "claude.subAgentsRunning": "{{count}} sub-agents running",
  "claude.thinking": "thinking",
  "claude.idle": "idle",
  "claude.lastReply": "last reply {{time}}",
  "claude.subAgentsActiveTitle": "{{count}} sub-agent(s) active",

  // MessageCard
  "claude.subAgent": "sub-agent",
  "claude.noContent": "(no content)",
  "claude.imagePlaceholder": "(image)",
  "claude.thinkingLabel": "Thinking",
  "claude.words": "{{count}} words",
  "claude.error": "error",
  "claude.result": "result",

  // SessionHeader
  "claude.noSessionSelected": "No session selected",
  "claude.sessionFallback": "Session {{id}}",
  "claude.liveTailingTranscript": "Live-tailing transcript",
  "claude.notTailing": "Not tailing",
  "claude.branch": "branch: {{branch}}",
  "claude.claudeCodeVersion": "Claude Code {{version}}",
  "claude.copySessionId": "Copy session id: {{id}}",

  // SessionPicker
  "claude.chooseSession": "Choose Claude session…",
  "claude.pickSession": "Pick a session",
  "claude.searchSessions": "Search sessions…",
  "claude.newSession": "New Claude session",
  "claude.noSessionsFound": "No sessions found.",

  // TranscriptFeed
  "claude.filterTranscript": "Filter transcript…",
  "claude.toggleThinkingBlocks": "Show / hide thinking blocks",
  "claude.thinkingToggle": "thinking",
  "claude.toggleSubAgentThreads": "Show / hide sub-agent threads",
  "claude.listeningFirstMessage": "Listening for the first message…",
  "claude.noEntriesYet": "This session has no entries yet.",
  "claude.noEntriesMatchFilter": "No entries match your filter.",
  "claude.jumpToLatest": "Jump to latest",
  "claude.latest": "latest",
  "claude.activeSubAgent": "Active sub-agent",
  "claude.startedAt": "Started {{time}}",
  "claude.endedAt": ", ended {{time}}",
  "claude.msgCount": "{{count}} msg",

  // relTime
  "claude.justNow": "just now",
  "claude.secondsAgo": "{{count}}s ago",
  "claude.minutesAgo": "{{count}}m ago",
  "claude.hoursAgo": "{{count}}h ago",
  "claude.daysAgo": "{{count}}d ago",
} as Record<string, string>;
