import { defaultNS, resources } from "../i18n";

/**
 * Registers the typed catalogs with i18next, enabling compile-time checks and
 * editor completion for every `t()` key (including namespace-qualified
 * "ns:key" calls from non-component modules).
 *
 * See https://www.i18next.com/overview/typescript
 */
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: typeof defaultNS;
    resources: (typeof resources)["en"];
  }
}
