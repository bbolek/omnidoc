import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { locale } from "@tauri-apps/plugin-os";

// Convenience re-export so components can `import { useTranslation } from "@/i18n"`.
export { useTranslation } from "react-i18next";

import enApp from "./locales/en/app";
import enClaude from "./locales/en/claude";
import enCommands from "./locales/en/commands";
import enCommon from "./locales/en/common";
import enEditor from "./locales/en/editor";
import enLayout from "./locales/en/layout";
import enMenu from "./locales/en/menu";
import enPlugins from "./locales/en/plugins";
import enSearch from "./locales/en/search";
import enSidebarA from "./locales/en/sidebarA";
import enSidebarB from "./locales/en/sidebarB";
import enTerminal from "./locales/en/terminal";
import enUi from "./locales/en/ui";
import enViewerA from "./locales/en/viewerA";
import enViewerB from "./locales/en/viewerB";
import enWelcome from "./locales/en/welcome";
import zhApp from "./locales/zh/app";
import zhClaude from "./locales/zh/claude";
import zhCommands from "./locales/zh/commands";
import zhCommon from "./locales/zh/common";
import zhEditor from "./locales/zh/editor";
import zhLayout from "./locales/zh/layout";
import zhMenu from "./locales/zh/menu";
import zhPlugins from "./locales/zh/plugins";
import zhSearch from "./locales/zh/search";
import zhSidebarA from "./locales/zh/sidebarA";
import zhSidebarB from "./locales/zh/sidebarB";
import zhTerminal from "./locales/zh/terminal";
import zhUi from "./locales/zh/ui";
import zhViewerA from "./locales/zh/viewerA";
import zhViewerB from "./locales/zh/viewerB";
import zhWelcome from "./locales/zh/welcome";

/**
 * One namespace per module — the standard i18next layout. Components pick
 * their catalog with `useTranslation("<ns>")` (or an array for cross-module
 * files) and use short, unprefixed keys.
 */
export const namespaces = [
  "app",
  "claude",
  "commands",
  "common",
  "editor",
  "layout",
  "menu",
  "plugins",
  "search",
  "sidebarA",
  "sidebarB",
  "terminal",
  "ui",
  "viewerA",
  "viewerB",
  "welcome",
] as const;

export type AppNamespace = (typeof namespaces)[number];

/** Catalog used when a component asks for no explicit namespace. */
export const defaultNS: AppNamespace = "common";

export const SUPPORTED_LANGUAGES = ["en", "zh"] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/**
 * Map an arbitrary BCP-47 tag (or browser language string) onto one of the
 * supported UI languages. Chinese (any regional variant) resolves to `zh`;
 * everything else falls back to English.
 */
export function normalizeLanguage(raw: string | null | undefined): AppLanguage {
  if (!raw) return "en";
  return raw.toLowerCase().startsWith("zh") ? "zh" : "en";
}

/**
 * Resolve the OS-preferred UI language. Under Tauri this asks the native
 * `plugin-os` locale API (real system locale); in a plain browser (dev server)
 * it falls back to `navigator.language`.
 */
export async function detectSystemLanguage(): Promise<AppLanguage> {
  try {
    const systemLocale = await locale();
    if (systemLocale) return normalizeLanguage(systemLocale);
  } catch {
    // Outside Tauri (vite dev server / tests) or permission missing.
  }
  return normalizeLanguage(typeof navigator !== "undefined" ? navigator.language : "en");
}

/**
 * Resources are typed (`as const`) and registered via `CustomTypeOptions`
 * (see `src/types/i18next.d.ts`), so `t()` validates keys and interpolations
 * at compile time.
 */
export const resources = {
  en: {
    app: enApp,
    claude: enClaude,
    commands: enCommands,
    common: enCommon,
    editor: enEditor,
    layout: enLayout,
    menu: enMenu,
    plugins: enPlugins,
    search: enSearch,
    sidebarA: enSidebarA,
    sidebarB: enSidebarB,
    terminal: enTerminal,
    ui: enUi,
    viewerA: enViewerA,
    viewerB: enViewerB,
    welcome: enWelcome,
  },
  zh: {
    app: zhApp,
    claude: zhClaude,
    commands: zhCommands,
    common: zhCommon,
    editor: zhEditor,
    layout: zhLayout,
    menu: zhMenu,
    plugins: zhPlugins,
    search: zhSearch,
    sidebarA: zhSidebarA,
    sidebarB: zhSidebarB,
    terminal: zhTerminal,
    ui: zhUi,
    viewerA: zhViewerA,
    viewerB: zhViewerB,
    welcome: zhWelcome,
  },
} as const;

let initialized = false;

/**
 * Initialise i18next once with the system language. Safe to call multiple
 * times; subsequent calls return the already-resolved language.
 */
export async function initI18n(): Promise<AppLanguage> {
  if (initialized) return i18n.language as AppLanguage;
  const lng = await detectSystemLanguage();
  await i18n.use(initReactI18next).init({
    resources,
    lng,
    fallbackLng: "en",
    supportedLngs: SUPPORTED_LANGUAGES,
    ns: namespaces,
    defaultNS,
    // Keys inside a namespace may still contain dots ("status.lines"), so keep
    // them literal; namespaces are addressed explicitly per component.
    keySeparator: false,
    nsSeparator: ":",
    interpolation: { escapeValue: false },
    returnEmptyString: false,
  });
  initialized = true;
  document.documentElement.lang = lng === "zh" ? "zh-CN" : "en";
  return lng;
}

export default i18n;
