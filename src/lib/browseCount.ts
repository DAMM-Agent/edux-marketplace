import type { Locale } from "../i18n/config";

export function formatBrowseCount(value: number | null | undefined, locale: Locale = "en") {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  return new Intl.NumberFormat(locale, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Math.round(value));
}
