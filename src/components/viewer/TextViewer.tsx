import { useRef, useState } from "react";
import { WrapText } from "lucide-react";
import { PlainTextEditor } from "../editor/PlainTextEditor";
import { ModeToggle } from "./ModeToggle";
import { useTabScrollMemory } from "../../hooks/useTabScrollMemory";
import { useTranslation } from "@/i18n";
import type { Tab } from "../../types";

interface Props {
  tab: Tab;
}

const MODES = ["view", "edit"] as const;
type Mode = (typeof MODES)[number];

export function TextViewer({ tab }: Props) {
  const { t } = useTranslation();
  const [wrap, setWrap] = useState(true);
  const [mode, setMode] = useState<Mode>("view");
  const editing = mode === "edit";
  const lines = tab.content.split("\n");
  const scrollRef = useRef<HTMLDivElement>(null);
  useTabScrollMemory(scrollRef, tab.id, "text");

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "4px 12px",
          borderBottom: "1px solid var(--color-border-muted)",
          background: "var(--color-bg-subtle)",
          fontSize: 12,
          color: "var(--color-text-muted)",
          flexShrink: 0,
        }}
      >
        <span>{t("viewerA.linesCount", { count: lines.length })}</span>
        {editing && tab.isDirty && (
          <span style={{ color: "var(--color-accent)" }}>
            {t("viewerA.unsaved")}
          </span>
        )}
        <div style={{ flex: 1 }} />
        <ModeToggle modes={MODES} value={mode} onChange={setMode} />
        {!editing && (
          <button
            onClick={() => setWrap((w) => !w)}
            title={t("viewerA.toggleWordWrap")}
            style={{
              background: wrap ? "var(--color-accent-subtle)" : "none",
              border: "none",
              borderRadius: "var(--radius-sm)",
              padding: "2px 6px",
              cursor: "pointer",
              color: wrap ? "var(--color-accent)" : "var(--color-text-muted)",
              display: "flex",
              alignItems: "center",
              gap: 4,
              fontSize: 12,
              fontFamily: "Inter, sans-serif",
            }}
          >
            <WrapText size={12} />
            {t("viewerA.wrap")}
          </button>
        )}
      </div>

      {/* Content */}
      {editing ? (
        <PlainTextEditor
          tab={tab}
          showToolbar
          showLineNumbers
          monospace
        />
      ) : (
        <div
          ref={scrollRef}
          className="selectable fade-in"
          style={{
            flex: 1,
            overflow: "auto",
            display: "flex",
            fontFamily: "'Fira Code', monospace",
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          <div
            style={{
              padding: "16px 8px 16px 16px",
              textAlign: "right",
              color: "var(--color-text-muted)",
              userSelect: "none",
              borderRight: "1px solid var(--color-border-muted)",
              background: "var(--color-bg-subtle)",
              flexShrink: 0,
              minWidth: 44,
            }}
          >
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>

          <pre
            style={{
              flex: 1,
              padding: "16px 24px",
              margin: 0,
              color: "var(--color-text)",
              background: "var(--color-bg)",
              whiteSpace: wrap ? "pre-wrap" : "pre",
              overflowX: wrap ? "hidden" : "auto",
              wordBreak: wrap ? "break-word" : "normal",
              lineHeight: 1.6,
            }}
          >
            {tab.content}
          </pre>
        </div>
      )}
    </div>
  );
}
