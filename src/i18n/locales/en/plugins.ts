/** Workspace save/open flows, file watcher notices and plugin-manager errors. */
export default {
  "plugins.workspaceDialogName": "Omnidoc Workspace",
  "plugins.saveWorkspaceFailed": "Failed to save workspace: {{error}}",
  "plugins.openWorkspaceFailed": "Failed to open workspace: {{error}}",
  "plugins.notValidWorkspaceFile": "Not a valid workspace file",
  "plugins.fileUpdated": "File updated",
  "plugins.tabUpdated": "{{name}} updated",
  "plugins.commandFailed": "Command \"{{label}}\" failed: {{error}}",
  "plugins.pluginLoadFailed": "Plugin \"{{id}}\" failed to load",
  "plugins.shortcutTaken": "Plugin \"{{id}}\" tried to bind {{shortcut}}, already taken by \"{{label}}\"",
  "plugins.couldNotOpenFolder": "Could not open plugins folder",
} as Record<string, string>;
