/**
 * Plain-browser preview support (dev server only).
 *
 * The app normally runs inside the Tauri webview where `__TAURI_INTERNALS__`
 * exists. When someone opens the Vite dev URL in a regular browser there is no
 * native runtime, and a few render-path calls (`getCurrentWindow()`, plugin
 * IPC…) would throw before React mounts. This installs the official
 * `@tauri-apps/api` mocks for that scenario only, so the UI stays browsable.
 *
 * Guarded by `import.meta.env.DEV` + the internals check at the call site:
 * production builds and the real desktop shell are unaffected.
 */
import { mockIPC, mockWindows } from "@tauri-apps/api/mocks";

type TauriInternalsWindow = Window & { __TAURI_INTERNALS__?: unknown };

export function isRunningInTauri(): boolean {
  return Boolean((window as TauriInternalsWindow).__TAURI_INTERNALS__);
}

export function installWebPreviewMocks(): void {
  if (isRunningInTauri()) return;

  // `getCurrentWindow()` looks up the window named "main" (the Tauri label).
  mockWindows("main");

  mockIPC((cmd) => {
    switch (cmd) {
      // Simulate a Chinese-locale OS so the preview shows the translated UI.
      case "plugin:os|locale":
        return "zh-CN";
      case "plugin:os|platform":
        return "windows";
      // Dialogs, filesystem, git, terminal… all behave as "user cancelled /
      // unavailable" in the preview; real flows need the desktop shell.
      default:
        return undefined;
    }
  });
}
