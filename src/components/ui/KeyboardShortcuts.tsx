import { useMemo, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useTranslation } from "../../i18n";
import { useUiStore } from "../../store/uiStore";
import { commandRegistry } from "../../plugins/pluginManager";
import { formatForDisplay } from "../../commands/shortcut";

const isMac = navigator.platform.toUpperCase().includes("MAC");

/**
 * Presentation-mode navigation lives in `PresentationMode.tsx` (which owns
 * the keyboard while presenting), so it doesn't go through the registry but
 * is still worth showing in the cheat sheet. Resolved with translated labels
 * inside the component (see `staticGroups`).
 */
const STATIC_GROUP_ITEMS: Array<{ keys: string[]; i18nKey: string }> = [
  { keys: ["→", "Space"], i18nKey: "ui.shortcuts.nextSlide" },
  { keys: ["←"], i18nKey: "ui.shortcuts.previousSlide" },
  { keys: ["Home"], i18nKey: "ui.shortcuts.firstSlide" },
  { keys: ["End"], i18nKey: "ui.shortcuts.lastSlide" },
  { keys: ["Escape"], i18nKey: "ui.shortcuts.exitPresentation" },
];

/**
 * Category display order for the cheat sheet (top-down File → Edit → View →
 * Terminal → Go → Help → Other). Keys resolve at render time because command
 * categories themselves are translated.
 */
const CATEGORY_KEYS = [
  "commands.category.file",
  "commands.category.edit",
  "commands.category.view",
  "commands.category.terminal",
  "commands.category.go",
  "commands.category.help",
] as const;

export function KeyboardShortcuts() {
  const { t } = useTranslation();
  const { shortcutsVisible, setShortcutsVisible } = useUiStore();

  const commands = useSyncExternalStore(
    (cb) => commandRegistry.subscribe(cb),
    () => commandRegistry.getAllCommands(),
    () => commandRegistry.getAllCommands(),
  );

  const groups = useMemo(() => {
    const byCategory = new Map<string, { keys: string[]; description: string }[]>();
    for (const cmd of commands) {
      if (!cmd.shortcut) continue;
      const cat = cmd.category ?? "Other";
      const bucket = byCategory.get(cat) ?? [];
      bucket.push({
        keys: [formatForDisplay(cmd.shortcut, isMac)],
        description: cmd.label,
      });
      byCategory.set(cat, bucket);
    }
    // Sort categories by the canonical order, with unknown categories
    // appended alphabetically at the end.
    const categoryOrder = [...CATEGORY_KEYS.map((k) => t(k)), t("ui.shortcuts.other")];
    const known = categoryOrder.filter((c) => byCategory.has(c));
    const unknown = [...byCategory.keys()]
      .filter((c) => !categoryOrder.includes(c))
      .sort();
    const ordered = [...known, ...unknown].map((group) => ({
      group,
      items: byCategory.get(group)!,
    }));
    const staticGroups = [
      {
        group: t("ui.shortcuts.presentation"),
        items: STATIC_GROUP_ITEMS.map((it) => ({
          keys: it.keys,
          description: t(it.i18nKey),
        })),
      },
    ];
    return [...ordered, ...staticGroups];
  }, [commands, t]);

  return createPortal(
    <AnimatePresence>
      {shortcutsVisible && (
        <motion.div
          className="shortcuts-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div className="shortcuts-backdrop" onClick={() => setShortcutsVisible(false)} />
          <motion.div
            className="shortcuts-panel"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.15 }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 16,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "var(--color-text)" }}>
                {t("ui.shortcuts.title")}
              </h2>
              <button
                onClick={() => setShortcutsVisible(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--color-text-muted)",
                  padding: 4,
                  borderRadius: "var(--radius-sm)",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {groups.map((group) => (
              <div key={group.group} style={{ marginBottom: 20 }}>
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--color-text-muted)",
                    marginBottom: 8,
                  }}
                >
                  {group.group}
                </div>
                {group.items.map((item, i) => (
                  <div key={i} className="shortcut-row">
                    <span style={{ color: "var(--color-text-secondary)", fontSize: 13 }}>
                      {item.description}
                    </span>
                    <div className="shortcut-keys">
                      {item.keys.map((key, j) => (
                        <kbd key={j}>{key}</kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
