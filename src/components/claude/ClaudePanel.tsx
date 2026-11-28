import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import { useClaudeStore, selectActiveSession } from "../../store/claudeStore";
import { SessionHeader } from "./SessionHeader";
import { CostMeter } from "./CostMeter";
import { ContextMeter } from "./ContextMeter";
import { TranscriptFeed } from "./TranscriptFeed";
import { SessionPicker } from "./SessionPicker";
import { ClaudePanelTerminal } from "./ClaudePanelTerminal";
import { Sparkles, AlertCircle } from "lucide-react";
import { useTranslation } from "@/i18n";
import { useTerminalStore } from "../../store/terminalStore";
import { spawnClaudeTerminal } from "../../store/terminalStore";

/**
 * The full Claude drawer body. Mounted once by `ClaudeDrawer`; owns no
 * layout of its own — the drawer shell controls width / visibility and we
 * just fill the vertical space.
 */
export function ClaudePanel() {
  const { t } = useTranslation();
  const sessions = useClaudeStore((s) => s.sessions);
  const activeSessionId = useClaudeStore((s) => s.activeSessionId);
  const selectSession = useClaudeStore((s) => s.selectSession);
  const watched = useClaudeStore((s) => s.watchedSessions);
  const binaryPath = useClaudeStore((s) => s.binaryPath);
  const binaryFound = useClaudeStore((s) => s.binaryFound);
  const hooksInstalled = useClaudeStore((s) => s.hooksInstalled);
  const hookPort = useClaudeStore((s) => s.hookPort);

  const { meta, entries, cost, activity } = useClaudeStore(
    useShallow((s) => selectActiveSession(s))
  );

  // Auto-select the most recently active session on first mount when none is
  // persisted, so the drawer isn't empty on a fresh install. Depend on the
  // first session id (not the whole `sessions` array) so this effect doesn't
  // re-fire on every `refreshSessions` — the array reference churns on every
  // ~/.claude filesystem notification.
  const firstSessionId = sessions[0]?.session_id ?? null;
  useEffect(() => {
    if (activeSessionId || !firstSessionId) return;
    void selectSession(firstSessionId);
  }, [activeSessionId, firstSessionId, selectSession]);

  const live = activeSessionId ? watched.has(activeSessionId) : false;
  const setActivePane = useTerminalStore((s) => s.setActivePane);
  const panes = useTerminalStore((s) => s.panes);
  const setPanelVisible = useTerminalStore((s) => s.setPanelVisible);

  const handleNewSession = async () => {
    // Pop the bottom terminal open and spawn a fresh `claude` PTY in the
    // active pane. The new session will appear in the picker once Claude
    // Code flushes its first JSONL line.
    setPanelVisible(true);
    const paneId = panes[0]?.id;
    await spawnClaudeTerminal(
      null,
      null,
      binaryPath ?? null,
      paneId,
      t("claude.newClaudeTerminal"),
    );
    if (paneId) setActivePane(paneId);
  };

  return (
    <div className="claude-panel">
      <div className="claude-panel-picker-row">
        <SessionPicker
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelect={(id) => void selectSession(id)}
          onNew={handleNewSession}
        />
      </div>

      {!meta ? (
        <EmptyState />
      ) : (
        <>
          <SessionHeader meta={meta} live={live} />
          <CostMeter cost={cost} live={live} />
          <ContextMeter entries={entries} />
          <TranscriptFeed entries={entries} live={live} activity={activity} />
          <ClaudePanelTerminal sessionId={activeSessionId} cwd={meta.cwd} />
        </>
      )}

      <div className="claude-panel-footer">
        <span
          className="claude-panel-footer-item"
          title={binaryPath ?? t("claude.cliNotFoundOnPath")}
        >
          {binaryFound ? (
            <>{t("claude.cliInstalled")}</>
          ) : (
            <>
              <AlertCircle size={10} /> {t("claude.cliMissing")}
            </>
          )}
        </span>
        <span
          className="claude-panel-footer-item"
          title={t("claude.hookServerOn", { port: hookPort })}
        >
          {hooksInstalled && hookPort ? (
            <>⚡ {t("claude.hooksActive", { port: hookPort })}</>
          ) : (
            <>{t("claude.hooksOff")}</>
          )}
        </span>
      </div>
    </div>
  );
}

function EmptyState() {
  const { t } = useTranslation();
  return (
    <div className="claude-empty-state">
      <div className="claude-empty-state-icon">
        <Sparkles size={32} />
      </div>
      <h3>{t("claude.noSessionsYet")}</h3>
      <p>
        {t("claude.emptyHintPre")}
        <code>claude</code>
        {t("claude.emptyHintPost")}
      </p>
    </div>
  );
}
