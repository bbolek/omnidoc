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
import zhHansApp from "./locales/zh-Hans/app";
import zhHansClaude from "./locales/zh-Hans/claude";
import zhHansCommands from "./locales/zh-Hans/commands";
import zhHansCommon from "./locales/zh-Hans/common";
import zhHansEditor from "./locales/zh-Hans/editor";
import zhHansLayout from "./locales/zh-Hans/layout";
import zhHansMenu from "./locales/zh-Hans/menu";
import zhHansPlugins from "./locales/zh-Hans/plugins";
import zhHansSearch from "./locales/zh-Hans/search";
import zhHansSidebarA from "./locales/zh-Hans/sidebarA";
import zhHansSidebarB from "./locales/zh-Hans/sidebarB";
import zhHansTerminal from "./locales/zh-Hans/terminal";
import zhHansUi from "./locales/zh-Hans/ui";
import zhHansViewerA from "./locales/zh-Hans/viewerA";
import zhHansViewerB from "./locales/zh-Hans/viewerB";
import zhHansWelcome from "./locales/zh-Hans/welcome";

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

/**
 * BCP-47 language codes. Simplified Chinese is explicitly `zh-Hans` (rather
 * than the ambiguous bare `zh`) so Traditional Chinese systems resolve to a
 * different code and fall back to English instead of being served Simplified
 * text. Adding a real Traditional catalog later only means adding locales/zh-Hant/.
 */
export const SUPPORTED_LANGUAGES = ["en", "zh-Hans"] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

function isTraditionalChinese(lower: string): boolean {
  return lower.includes("hant") || /[-_](tw|hk|mo)([-_]|$)/.test(lower);
}

/**
 * Map an arbitrary BCP-47 tag onto one of the supported UI languages.
 * - any `zh` variant that is not Traditional -> `zh-Hans`
 * - Traditional Chinese (`zh-Hant`, `zh-TW`, `zh-HK`, `zh-MO`) -> English,
 *   because only a Simplified catalog exists today
 * - everything else -> English
 */
export function normalizeLanguage(raw: string | null | undefined): AppLanguage {
  if (!raw) return "en";
  const lower = raw.toLowerCase();
  if (!lower.startsWith("zh")) return "en";
  return isTraditionalChinese(lower) ? "en" : "zh-Hans";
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
  "zh-Hans": {
    app: zhHansApp,
    claude: zhHansClaude,
    commands: zhHansCommands,
    common: zhHansCommon,
    editor: zhHansEditor,
    layout: zhHansLayout,
    menu: zhHansMenu,
    plugins: zhHansPlugins,
    search: zhHansSearch,
    sidebarA: zhHansSidebarA,
    sidebarB: zhHansSidebarB,
    terminal: zhHansTerminal,
    ui: zhHansUi,
    viewerA: zhHansViewerA,
    viewerB: zhHansViewerB,
    welcome: zhHansWelcome,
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
  document.documentElement.lang = lng === "zh-Hans" ? "zh-Hans" : "en";
  return lng;
}

export default i18n;
