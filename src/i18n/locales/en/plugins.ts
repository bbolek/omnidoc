/** Workspace save/open flows, file watcher notices and plugin-manager errors. */
export default {
  "workspaceDialogName": "Omnidoc Workspace",
  "saveWorkspaceFailed": "Failed to save workspace: {{error}}",
  "openWorkspaceFailed": "Failed to open workspace: {{error}}",
  "notValidWorkspaceFile": "Not a valid workspace file",
  "fileUpdated": "File updated",
  "tabUpdated": "{{name}} updated",
  "commandFailed": "Command \"{{label}}\" failed: {{error}}",
  "pluginLoadFailed": "Plugin \"{{id}}\" failed to load",
  "shortcutTaken": "Plugin \"{{id}}\" tried to bind {{shortcut}}, already taken by \"{{label}}\"",
  "couldNotOpenFolder": "Could not open plugins folder",
} as const;
