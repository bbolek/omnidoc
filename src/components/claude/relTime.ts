import type { TFunction } from "i18next";

/**
 * Translator shape accepted by `relTime`. Matches the `t` returned by
 * `useTranslation()` (default `translation` namespace) so callers can pass it
 * straight through without adapters. Type-only import — no runtime coupling.
 */
export type RelTimeTranslator = TFunction<"translation", undefined>;

/** Short, human-readable deltas for the "2s ago" tail of streaming messages,
 *  where tabular-nums keeps the width stable. Pass `t` to localize the copy;
 *  without it the original English strings are returned. */
export function relTime(
  tsMs: number,
  nowMs: number,
  t?: RelTimeTranslator,
): string {
  if (!tsMs) return "";
  const diff = Math.max(0, nowMs - tsMs);
  if (diff < 5_000) return t ? t("claude.justNow") : "just now";
  if (diff < 60_000) {
    const n = Math.floor(diff / 1000);
    return t ? t("claude.secondsAgo", { count: n }) : `${n}s ago`;
  }
  if (diff < 3_600_000) {
    const n = Math.floor(diff / 60_000);
    return t ? t("claude.minutesAgo", { count: n }) : `${n}m ago`;
  }
  if (diff < 86_400_000) {
    const n = Math.floor(diff / 3_600_000);
    return t ? t("claude.hoursAgo", { count: n }) : `${n}h ago`;
  }
  const n = Math.floor(diff / 86_400_000);
  return t ? t("claude.daysAgo", { count: n }) : `${n}d ago`;
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(s < 10 ? 1 : 0)}s`;
  const m = s / 60;
  if (m < 60) return `${Math.floor(m)}m ${Math.round(s % 60)}s`;
  const h = m / 60;
  return `${Math.floor(h)}h ${Math.round(m % 60)}m`;
}
