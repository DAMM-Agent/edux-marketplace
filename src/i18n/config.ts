const SUPPORTED_LOCALES = ["en", "zh-CN"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
const LOCALE_COOKIE = "eduxhub-locale";

export function normalizeLocale(value: unknown): Locale | null {
  if (typeof value !== "string") return null;
  if (/^zh(?:-|$)/i.test(value)) return "zh-CN";
  if (/^en(?:-|$)/i.test(value)) return "en";
  return null;
}

export function getCookieLocale(cookieHeader?: string | null): Locale | null {
  for (const part of cookieHeader?.split(";") ?? []) {
    const [name, ...value] = part.trim().split("=");
    if (name !== LOCALE_COOKIE) continue;
    try {
      const decoded = decodeURIComponent(value.join("="));
      return SUPPORTED_LOCALES.find((locale) => locale === decoded) ?? null;
    } catch {
      return null;
    }
  }
  return null;
}

export function resolveLocale(
  cookieHeader?: string | null,
  acceptLanguage?: string | null,
): Locale {
  const saved = getCookieLocale(cookieHeader);
  if (saved) return saved;
  const languages = (acceptLanguage ?? "")
    .split(",")
    .map((entry, index) => {
      const [language, ...parameters] = entry.trim().split(";");
      const quality = parameters.find((part) => part.trim().startsWith("q="));
      const weight = quality ? Number(quality.trim().slice(2)) : 1;
      return { language, weight, index };
    })
    .filter(({ weight }) => Number.isFinite(weight) && weight > 0 && weight <= 1)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  for (const { language } of languages) {
    const locale = normalizeLocale(language);
    if (locale) return locale;
  }
  return DEFAULT_LOCALE;
}

export function createLocaleCookie(locale: Locale, secure = false): string {
  return `${LOCALE_COOKIE}=${locale}; Max-Age=34560000; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}
