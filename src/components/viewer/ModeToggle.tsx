import { useTranslation } from "@/i18n";

interface Props<T extends string> {
  modes: readonly T[];
  value: T;
  onChange: (mode: T) => void;
}

/**
 * Human label for the shared view-mode identifiers. Unknown ids fall back to
 * the raw identifier, so new viewers can reuse this component freely.
 */
function modeLabel<T extends string>(t: (key: "modeView" | "modeEdit" | "modeTable" | "modePreview" | "modeSource" | "modeTree") => string, mode: T): string {
  switch (mode) {
    case "view": return t("modeView");
    case "edit": return t("modeEdit");
    case "table": return t("modeTable");
    case "preview": return t("modePreview");
    case "source": return t("modeSource");
    case "tree": return t("modeTree");
    default: return mode;
  }
}

export function ModeToggle<T extends string>({ modes, value, onChange }: Props<T>) {
  const { t } = useTranslation("viewerB");
  return (
    <div
      style={{
        display: "inline-flex",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-sm)",
        overflow: "hidden",
        fontSize: 12,
      }}
    >
      {modes.map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => onChange(m)}
          style={{
            padding: "3px 10px",
            background: value === m ? "var(--color-accent)" : "var(--color-bg-subtle)",
            color: value === m ? "var(--color-accent-fg)" : "var(--color-text-muted)",
            border: "none",
            cursor: "pointer",
            fontFamily: "Inter, sans-serif",
            fontWeight: value === m ? 600 : 400,
            transition: "background 0.1s",
            textTransform: "capitalize",
          }}
        >
          {modeLabel(t, m)}
        </button>
      ))}
    </div>
  );
}
