/** Built-in command labels, categories and their user-facing messages.
 * Consumed by the menu bar, native macOS menu, command palette and the
 * keyboard-shortcut overlay. Non-component modules read these via `i18n.t()`. */
export default {
  "commands.allSupported": "All supported",
  "commands.category.file": "File",
  "commands.category.edit": "Edit",
  "commands.category.view": "View",
  "commands.category.terminal": "Terminal",
  "commands.category.go": "Go",
  "commands.category.help": "Help",

  "commands.file.openFile": "Open File…",
  "commands.file.openFolder": "Open Folder…",
  "commands.file.addFolder": "Add Folder to Workspace…",
  "commands.file.saveWorkspace": "Save Workspace…",
  "commands.file.openWorkspace": "Open Workspace…",
  "commands.file.exportPdf": "Export to PDF…",
  "commands.file.closeTab": "Close Tab",
  "commands.file.closeAllTabs": "Close All Tabs",

  "commands.edit.find": "Find in File",
  "commands.edit.findNext": "Find Next",
  "commands.edit.findPrevious": "Find Previous",
  "commands.edit.globalSearch": "Find in All Files",
  "commands.edit.format": "Format Document",

  "commands.view.toggleSidebar": "Toggle Sidebar",
  "commands.view.toggleTerminal": "Toggle Terminal",
  "commands.view.toggleSplitView": "Toggle Split View",
  "commands.view.toggleMinimap": "Toggle Minimap",
  "commands.view.zenMode": "Toggle Zen Mode",
  "commands.view.fullscreen": "Toggle Fullscreen",
  "commands.view.presentation": "Start Presentation",
  "commands.view.zoomIn": "Zoom In",
  "commands.view.zoomOut": "Zoom Out",
  "commands.view.zoomReset": "Reset Zoom",

  "commands.terminal.new": "New Terminal",

  "commands.go.nextTab": "Next Tab",
  "commands.go.prevTab": "Previous Tab",
  "commands.go.quickOpen": "Quick Open File…",
  "commands.go.commandPalette": "Command Palette…",

  "commands.help.shortcuts": "Keyboard Shortcuts",

  "commands.format.notSupported": "Format not supported for this file type",
  "commands.format.failed": "Format failed: {{error}}",
  "commands.format.formatted": "Document formatted",
  "commands.format.alreadyFormatted": "Already formatted",
  "commands.presentation.openMarkdown": "Open a Markdown file to present",
  "commands.presentation.markdownOnly": "Presentation mode is for Markdown files",
} as Record<string, string>;
