/** Built-in command labels, categories and their user-facing messages.
 * Consumed by the menu bar, native macOS menu, command palette and the
 * keyboard-shortcut overlay. Non-component modules read these via `i18n.t()`. */
export default {
  "allSupported": "All supported",
  "category.file": "File",
  "category.edit": "Edit",
  "category.view": "View",
  "category.terminal": "Terminal",
  "category.go": "Go",
  "category.help": "Help",

  "file.openFile": "Open File…",
  "file.openFolder": "Open Folder…",
  "file.addFolder": "Add Folder to Workspace…",
  "file.saveWorkspace": "Save Workspace…",
  "file.openWorkspace": "Open Workspace…",
  "file.exportPdf": "Export to PDF…",
  "file.closeTab": "Close Tab",
  "file.closeAllTabs": "Close All Tabs",

  "edit.find": "Find in File",
  "edit.findNext": "Find Next",
  "edit.findPrevious": "Find Previous",
  "edit.globalSearch": "Find in All Files",
  "edit.format": "Format Document",

  "view.toggleSidebar": "Toggle Sidebar",
  "view.toggleTerminal": "Toggle Terminal",
  "view.toggleSplitView": "Toggle Split View",
  "view.toggleMinimap": "Toggle Minimap",
  "view.zenMode": "Toggle Zen Mode",
  "view.fullscreen": "Toggle Fullscreen",
  "view.presentation": "Start Presentation",
  "view.zoomIn": "Zoom In",
  "view.zoomOut": "Zoom Out",
  "view.zoomReset": "Reset Zoom",

  "terminal.new": "New Terminal",

  "go.nextTab": "Next Tab",
  "go.prevTab": "Previous Tab",
  "go.quickOpen": "Quick Open File…",
  "go.commandPalette": "Command Palette…",

  "help.shortcuts": "Keyboard Shortcuts",

  "format.notSupported": "Format not supported for this file type",
  "format.failed": "Format failed: {{error}}",
  "format.formatted": "Document formatted",
  "format.alreadyFormatted": "Already formatted",
  "presentation.openMarkdown": "Open a Markdown file to present",
  "presentation.markdownOnly": "Presentation mode is for Markdown files",
} as const;
