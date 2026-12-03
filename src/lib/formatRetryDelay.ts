import type { Locale } from "../i18n/config";

export function formatRetryDelay(retryAfterSeconds: number | null, locale: Locale = "en") {
  if (locale === "zh-CN") {
    if (!retryAfterSeconds || retryAfterSeconds <= 0) return "片刻后";
    return retryAfterSeconds < 60
      ? `约 ${retryAfterSeconds} 秒后`
      : `约 ${Math.ceil(retryAfterSeconds / 60)} 分钟后`;
  }
  if (!retryAfterSeconds || retryAfterSeconds <= 0) return "in a moment";
  if (retryAfterSeconds < 60) {
    return `in about ${retryAfterSeconds} second${retryAfterSeconds === 1 ? "" : "s"}`;
  }
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return `in about ${minutes} minute${minutes === 1 ? "" : "s"}`;
}
