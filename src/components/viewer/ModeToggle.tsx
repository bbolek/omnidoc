import { useTranslation } from "@/i18n";

interface Props<T extends string> {
  modes: readonly T[];
  value: T;
  onChange: (mode: T) => void;
}

/**
 * Mode identifiers shared across viewers. They are internal state values, so
 * the map only supplies display labels; unknown modes fall back to the raw id.
 */
const MODE_LABEL_KEYS: Record<string, string> = {
  view: "viewerB.modeView",
  edit: "viewerB.modeEdit",
  table: "viewerB.modeTable",
  preview: "viewerB.modePreview",
  source: "viewerB.modeSource",
  tree: "viewerB.modeTree",
};

export function ModeToggle<T extends string>({ modes, value, onChange }: Props<T>) {
  const { t } = useTranslation();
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
          {MODE_LABEL_KEYS[m] ? t(MODE_LABEL_KEYS[m]) : m}
        </button>
      ))}
    </div>
  );
}
