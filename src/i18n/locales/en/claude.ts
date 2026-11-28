/** Claude panel: timeline, picker, meters, transcript and terminal slot. */
export default {
  // AgentTimeline
  "agents": "agents",
  "subAgentCountOne": "{{count}} sub-agent",
  "subAgentCountMany": "{{count}} sub-agents",
  "maxConcurrentSubAgents": "Max concurrent sub-agents",
  "upToAtOnce": "up to {{count}} at once",
  "noSubAgentsYet": "no sub-agents yet",
  "clearLaneFilter": "Clear lane filter",
  "clearFilter": "clear filter",
  "mainAgent": "main agent",
  "mainLabel": "main",
  "msgs": "{{count}} msgs",
  "soloViewMainAgent": "Solo-view the main agent",
  "runningToolTitle": "Running {{tool}}",

  // ClaudePanel
  "cliNotFoundOnPath": "claude not found on PATH",
  "cliInstalled": "✓ claude CLI",
  "cliMissing": "no claude CLI",
  "hookServerOn": "Hook server on 127.0.0.1:{{port}}",
  "hooksActive": "hooks :{{port}}",
  "hooksOff": "hooks off",
  "noSessionsYet": "No Claude sessions yet",
  "emptyHintPre": "Run ",
  "emptyHintPost":
    " in any terminal and this panel will light up with live transcripts, sub-agent threads, and cost estimates. Pick an existing session from the dropdown above, or start a new one.",
  "newClaudeTerminal": "new claude",

  // ClaudePanelTerminal
  "dragToResize": "Drag to resize",
  "collapseTerminal": "Collapse terminal",
  "expandTerminal": "Expand terminal",
  "terminal": "Terminal",
  "closeTerminal": "Close terminal",
  "openShellIn": "Open shell in {{cwd}}",
  "openShell": "Open shell",
  "resumeSession": "Resume this Claude session",
  "noSession": "No session",
  "termHint": "Start a terminal to interact with this session directly.",
  "resumeWithClaude": "Resume with claude",
  "plainShell": "Plain shell",

  // ContextMeter
  "contextWindowUsage": "Context window usage (/context)",
  "context": "context",
  "freeSpaceLeft": "Free space left in window",
  "free": "free",
  "contextInput": "input",
  "contextCached": "cached",
  "contextOutput": "output",

  // CostMeter
  "costInput": "Input",
  "costOutput": "Output",
  "costCacheWrite": "Cache+",
  "costCacheRead": "Cache↻",
  "modelNotInPricing": "Model not in pricing table",
  "tokensOnly": "tokens only",
  "mainVsSubCost": "Main vs sub-agent cost",
  "tokenMix": "Token mix (stacked)",
  "liveTailingThis": "Live-tailing this session",
  "live": "live",

  // LiveTicker
  "stoppedWithError": "stopped with error",
  "runningTool": "running {{tool}}",
  "forDuration": "for {{duration}}",
  "subAgentOne": "sub-agent {{type}}",
  "running": "running",
  "subAgentsRunning": "{{count}} sub-agents running",
  "thinking": "thinking",
  "idle": "idle",
  "lastReply": "last reply {{time}}",
  "subAgentsActiveTitle": "{{count}} sub-agent(s) active",

  // MessageCard
  "subAgent": "sub-agent",
  "noContent": "(no content)",
  "imagePlaceholder": "(image)",
  "thinkingLabel": "Thinking",
  "words": "{{count}} words",
  "error": "error",
  "result": "result",

  // SessionHeader
  "noSessionSelected": "No session selected",
  "sessionFallback": "Session {{id}}",
  "liveTailingTranscript": "Live-tailing transcript",
  "notTailing": "Not tailing",
  "branch": "branch: {{branch}}",
  "claudeCodeVersion": "Claude Code {{version}}",
  "copySessionId": "Copy session id: {{id}}",

  // SessionPicker
  "chooseSession": "Choose Claude session…",
  "pickSession": "Pick a session",
  "searchSessions": "Search sessions…",
  "newSession": "New Claude session",
  "noSessionsFound": "No sessions found.",

  // TranscriptFeed
  "filterTranscript": "Filter transcript…",
  "toggleThinkingBlocks": "Show / hide thinking blocks",
  "thinkingToggle": "thinking",
  "toggleSubAgentThreads": "Show / hide sub-agent threads",
  "listeningFirstMessage": "Listening for the first message…",
  "noEntriesYet": "This session has no entries yet.",
  "noEntriesMatchFilter": "No entries match your filter.",
  "jumpToLatest": "Jump to latest",
  "latest": "latest",
  "activeSubAgent": "Active sub-agent",
  "startedAt": "Started {{time}}",
  "endedAt": ", ended {{time}}",
  "msgCount": "{{count}} msg",

  // relTime
  "justNow": "just now",
  "secondsAgo": "{{count}}s ago",
  "minutesAgo": "{{count}}m ago",
  "hoursAgo": "{{count}}h ago",
  "daysAgo": "{{count}}d ago",
} as const;
