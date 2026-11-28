/**
 * Register every built-in app action as a command in the registry.
 *
 * Called once at app startup (from `App.tsx`). After this runs, the menu bar,
 * the command palette, the `?` overlay, and the global keyboard handler all
 * read the same registry — no more if/else chain duplicating the action set.
 *
 * Handlers lazy-grab store state via `getState()` so this module stays free
 * of React hooks and can run in any context (including the menu wiring on
 * the Tauri side).
 */

import { open } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import i18n from "../i18n";
import { commandRegistry } from "../plugins/pluginManager";
import { useFileStore } from "../store/fileStore";
import { useUiStore } from "../store/uiStore";
import { useTerminalStore, spawnTerminalForFolder } from "../store/terminalStore";
import { saveWorkspace, openWorkspace } from "../utils/workspace";
import { getFileExtension, getFileName, getFileType } from "../utils/fileUtils";
import { canFormat, formatContent } from "../utils/formatUtils";
import { showToast } from "../components/ui/Toast";
import type { FileInfo } from "../types";

let registered = false;

export function registerBuiltinCommands(): void {
  if (registered) return;
  registered = true;

  const r = commandRegistry.registerCoreCommand.bind(commandRegistry);
  const t = (key: string, options?: Record<string, string | number>) =>
    options ? i18n.t(key, options) : i18n.t(key);

  // ── File ────────────────────────────────────────────────────────────────

  r({
    id: "file.openFile",
    label: t("commands.file.openFile"),
    shortcut: "Mod+O",
    category: t("commands.category.file"),
    keywords: ["open"],
    menu: { path: ["File"], order: 10 },
    handler: async () => {
      const selected = await open({
        multiple: false,
        filters: [
          {
            name: t("commands.allSupported"),
            extensions: [
              "md", "mdx", "markdown",
              "json", "yaml", "yml", "toml",
              "js", "jsx", "ts", "tsx", "py", "rs", "go", "java",
              "c", "cpp", "h", "cs", "rb", "php", "lua", "sh",
              "css", "scss", "html", "xml", "sql",
              "csv", "tsv", "txt", "log",
              "vtt",
            ],
          },
        ],
      });
      if (typeof selected !== "string") return;
      const [content, info] = await Promise.all([
        invoke<string>("read_file", { path: selected }),
        invoke<FileInfo>("get_file_info", { path: selected }),
      ]);
      useFileStore.getState().openFile(selected, getFileName(selected), content, info);
    },
  });

  r({
    id: "file.openFolder",
    label: t("commands.file.openFolder"),
    shortcut: "Mod+Shift+O",
    category: t("commands.category.file"),
    keywords: ["open", "workspace"],
    menu: { path: ["File"], order: 20 },
    handler: async () => {
      const selected = await open({ directory: true, multiple: false });
      if (typeof selected !== "string") return;
      // Match Titlebar's behavior: replace workspace. (The dirty-tab guard
      // dialog is titlebar-button only; menu/palette skips it for parity
      // with the keyboard shortcut path, which never had that guard either.)
      useFileStore.getState().replaceFolders([selected]);
    },
  });

  r({
    id: "file.addFolder",
    label: t("commands.file.addFolder"),
    category: t("commands.category.file"),
    keywords: ["folder", "workspace"],
    menu: { path: ["File"], order: 30 },
    handler: async () => {
      const selected = await open({ directory: true, multiple: false });
      if (typeof selected !== "string") return;
      await useFileStore.getState().addFolder(selected);
    },
  });

  r({
    id: "file.saveWorkspace",
    label: t("commands.file.saveWorkspace"),
    shortcut: "Mod+Alt+S",
    category: t("commands.category.file"),
    keywords: ["workspace", "session"],
    menu: { path: ["File"], order: 50, separatorBefore: true },
    handler: () => saveWorkspace(),
  });

  r({
    id: "file.openWorkspace",
    label: t("commands.file.openWorkspace"),
    shortcut: "Mod+Alt+O",
    category: t("commands.category.file"),
    keywords: ["workspace", "session"],
    menu: { path: ["File"], order: 60 },
    handler: () => openWorkspace(),
  });

  r({
    id: "file.exportPdf",
    label: t("commands.file.exportPdf"),
    category: t("commands.category.file"),
    keywords: ["print", "pdf", "export"],
    menu: { path: ["File"], order: 70, separatorBefore: true },
    handler: () => {
      const { tabs, activeTabId } = useFileStore.getState();
      const activeTab = tabs.find((t) => t.id === activeTabId);
      const previousTitle = document.title;
      if (activeTab?.name) document.title = activeTab.name;
      try {
        window.print();
      } finally {
        setTimeout(() => { document.title = previousTitle; }, 1000);
      }
    },
  });

  r({
    id: "file.closeTab",
    label: t("commands.file.closeTab"),
    shortcut: "Mod+W",
    additionalShortcuts: ["Ctrl+F4"],
    category: t("commands.category.file"),
    when: () => useFileStore.getState().activeTabId !== null,
    menu: { path: ["File"], order: 80, separatorBefore: true },
    handler: () => {
      const { activeTabId, closeTab } = useFileStore.getState();
      if (activeTabId) closeTab(activeTabId);
    },
  });

  r({
    id: "file.closeAllTabs",
    label: t("commands.file.closeAllTabs"),
    shortcut: "Mod+Shift+W",
    category: t("commands.category.file"),
    menu: { path: ["File"], order: 81 },
    handler: () => useFileStore.getState().closeAllTabs(),
  });

  // ── Edit ────────────────────────────────────────────────────────────────

  r({
    id: "edit.find",
    label: t("commands.edit.find"),
    shortcut: "Mod+F",
    category: t("commands.category.edit"),
    keywords: ["search"],
    menu: { path: ["Edit"], order: 10 },
    handler: () => useUiStore.getState().toggleSearch(),
  });

  r({
    id: "edit.findNext",
    label: t("commands.edit.findNext"),
    shortcut: "F3",
    category: t("commands.category.edit"),
    menu: { path: ["Edit"], order: 11 },
    handler: () => {
      const ui = useUiStore.getState();
      if (!ui.searchVisible) {
        ui.setSearchVisible(true);
      } else {
        window.dispatchEvent(
          new CustomEvent("search:navigate", { detail: { direction: 1 } }),
        );
      }
    },
  });

  r({
    id: "edit.findPrevious",
    label: t("commands.edit.findPrevious"),
    shortcut: "Shift+F3",
    category: t("commands.category.edit"),
    menu: { path: ["Edit"], order: 12 },
    handler: () => {
      const ui = useUiStore.getState();
      if (!ui.searchVisible) {
        ui.setSearchVisible(true);
      } else {
        window.dispatchEvent(
          new CustomEvent("search:navigate", { detail: { direction: -1 } }),
        );
      }
    },
  });

  r({
    id: "edit.globalSearch",
    label: t("commands.edit.globalSearch"),
    shortcut: "Mod+Shift+F",
    category: t("commands.category.edit"),
    keywords: ["search", "global"],
    menu: { path: ["Edit"], order: 20, separatorBefore: true },
    handler: () => {
      const ui = useUiStore.getState();
      ui.setActiveSidebarPanel("search");
      // Select any existing query so the next keystroke replaces it.
      ui.requestSearchFocus();
    },
  });

  r({
    id: "edit.format",
    label: t("commands.edit.format"),
    shortcut: "Shift+Alt+F",
    category: t("commands.category.edit"),
    keywords: ["format", "prettify", "beautify"],
    when: () => {
      const { tabs, activeTabId } = useFileStore.getState();
      const tab = tabs.find((t) => t.id === activeTabId);
      if (!tab) return false;
      const ext = getFileExtension(tab.path);
      return canFormat(getFileType(ext), ext);
    },
    menu: { path: ["Edit"], order: 30, separatorBefore: true },
    handler: () => {
      const { tabs, activeTabId, updateTabContent } = useFileStore.getState();
      const tab = tabs.find((t) => t.id === activeTabId);
      if (!tab) return;
      const ext = getFileExtension(tab.path);
      const fileType = getFileType(ext);
      if (!canFormat(fileType, ext)) {
        showToast({ message: t("commands.format.notSupported"), type: "info" });
        return;
      }
      const { result, error } = formatContent(tab.content, fileType, ext);
      if (error) {
        showToast({ message: t("commands.format.failed", { error }), type: "error" });
      } else if (result !== tab.content) {
        updateTabContent(tab.id, result);
        showToast({ message: t("commands.format.formatted"), type: "success" });
      } else {
        showToast({ message: t("commands.format.alreadyFormatted"), type: "info" });
      }
    },
  });

  // ── View ────────────────────────────────────────────────────────────────

  r({
    id: "view.toggleSidebar",
    label: t("commands.view.toggleSidebar"),
    shortcut: "Mod+B",
    category: t("commands.category.view"),
    menu: { path: ["View"], order: 10 },
    handler: () => useUiStore.getState().toggleSidebar(),
  });

  r({
    id: "view.toggleTerminal",
    label: t("commands.view.toggleTerminal"),
    shortcut: "Mod+`",
    category: t("commands.category.view"),
    keywords: ["terminal", "shell", "console"],
    menu: { path: ["View"], order: 14 },
    handler: () => useTerminalStore.getState().togglePanel(),
  });

  r({
    id: "terminal.new",
    label: t("commands.terminal.new"),
    shortcut: "Mod+Shift+`",
    category: t("commands.category.terminal"),
    keywords: ["terminal", "shell", "console", "new"],
    menu: { path: ["Terminal"], order: 10 },
    handler: async () => {
      // Root the new terminal in the currently-active terminal's folder if
      // any, otherwise the primary workspace folder. Always spawns a fresh
      // PTY so running the command repeatedly stacks terminals.
      const termState = useTerminalStore.getState();
      const folders = useFileStore.getState().folders;
      const activeTerm = termState.terminals.find(
        (t) => t.id === termState.activeTerminalId
      );
      const folderPath =
        activeTerm?.folderPath ?? folders[0]?.path ?? null;
      termState.setPanelVisible(true);
      await spawnTerminalForFolder(folderPath);
    },
  });

  r({
    id: "view.splitView",
    label: t("commands.view.toggleSplitView"),
    shortcut: "Mod+\\",
    category: t("commands.category.view"),
    menu: { path: ["View"], order: 11 },
    handler: () => {
      const { splitView, setSplitView } = useFileStore.getState();
      setSplitView(!splitView);
    },
  });

  r({
    id: "view.toggleMinimap",
    label: t("commands.view.toggleMinimap"),
    shortcut: "Mod+Shift+M",
    category: t("commands.category.view"),
    menu: { path: ["View"], order: 12 },
    handler: () => useUiStore.getState().toggleMinimap(),
  });

  r({
    id: "view.zenMode",
    label: t("commands.view.zenMode"),
    shortcut: "Mod+Shift+Z",
    category: t("commands.category.view"),
    keywords: ["focus", "distraction-free"],
    menu: { path: ["View"], order: 20, separatorBefore: true },
    handler: () => useUiStore.getState().toggleZenMode(),
  });

  r({
    id: "view.fullscreen",
    label: t("commands.view.fullscreen"),
    shortcut: "F11",
    category: t("commands.category.view"),
    menu: { path: ["View"], order: 21 },
    handler: async () => {
      const win = getCurrentWindow();
      try {
        const full = await win.isFullscreen();
        await win.setFullscreen(!full);
      } catch (err) {
        console.error("toggle fullscreen failed:", err);
      }
    },
  });

  r({
    id: "view.presentation",
    label: t("commands.view.presentation"),
    shortcut: "Mod+Alt+P",
    category: t("commands.category.view"),
    keywords: ["slides", "deck"],
    when: () => {
      const { tabs, activeTabId } = useFileStore.getState();
      const tab = tabs.find((t) => t.id === activeTabId);
      if (!tab) return false;
      return getFileType(getFileExtension(tab.path)) === "markdown";
    },
    menu: { path: ["View"], order: 22 },
    handler: () => {
      const ui = useUiStore.getState();
      if (ui.presentationVisible) {
        ui.setPresentationVisible(false);
        return;
      }
      const { tabs, activeTabId } = useFileStore.getState();
      const tab = tabs.find((t) => t.id === activeTabId);
      if (!tab) {
        showToast({ message: t("commands.presentation.openMarkdown"), type: "info" });
        return;
      }
      if (getFileType(getFileExtension(tab.path)) !== "markdown") {
        showToast({ message: t("commands.presentation.markdownOnly"), type: "info" });
        return;
      }
      ui.setPresentationVisible(true);
    },
  });

  r({
    id: "view.zoomIn",
    label: t("commands.view.zoomIn"),
    shortcut: "Mod+=",
    additionalShortcuts: ["Mod+Shift+="], // Ctrl++ on most layouts
    category: t("commands.category.view"),
    menu: { path: ["View"], order: 30, separatorBefore: true },
    handler: () => useUiStore.getState().increaseZoom(),
  });

  r({
    id: "view.zoomOut",
    label: t("commands.view.zoomOut"),
    shortcut: "Mod+-",
    category: t("commands.category.view"),
    menu: { path: ["View"], order: 31 },
    handler: () => useUiStore.getState().decreaseZoom(),
  });

  r({
    id: "view.zoomReset",
    label: t("commands.view.zoomReset"),
    shortcut: "Mod+0",
    category: t("commands.category.view"),
    menu: { path: ["View"], order: 32 },
    handler: () => useUiStore.getState().resetZoom(),
  });

  // ── Go ──────────────────────────────────────────────────────────────────

  r({
    id: "go.nextTab",
    label: t("commands.go.nextTab"),
    shortcut: "Ctrl+Tab",
    additionalShortcuts: ["Ctrl+PageDown"],
    category: t("commands.category.go"),
    menu: { path: ["Go"], order: 10 },
    handler: () => useFileStore.getState().nextTab(),
  });

  r({
    id: "go.prevTab",
    label: t("commands.go.prevTab"),
    shortcut: "Ctrl+Shift+Tab",
    additionalShortcuts: ["Ctrl+PageUp"],
    category: t("commands.category.go"),
    menu: { path: ["Go"], order: 11 },
    handler: () => useFileStore.getState().prevTab(),
  });

  r({
    id: "go.quickOpen",
    label: t("commands.go.quickOpen"),
    shortcut: "Mod+P",
    category: t("commands.category.go"),
    keywords: ["files", "fuzzy"],
    menu: { path: ["Go"], order: 20, separatorBefore: true },
    handler: () => useUiStore.getState().setQuickOpenVisible(true),
  });

  r({
    id: "go.commandPalette",
    label: t("commands.go.commandPalette"),
    shortcut: "Mod+Shift+P",
    category: t("commands.category.go"),
    keywords: ["commands", "actions"],
    menu: { path: ["Go"], order: 21 },
    handler: () => useUiStore.getState().setCommandPaletteVisible(true),
  });

  // ── Help ────────────────────────────────────────────────────────────────

  r({
    id: "help.shortcuts",
    label: t("commands.help.shortcuts"),
    shortcut: "?",
    category: t("commands.category.help"),
    menu: { path: ["Help"], order: 10 },
    handler: () => useUiStore.getState().setShortcutsVisible(true),
  });
}
