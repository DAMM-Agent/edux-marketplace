import type { Locale } from "../i18n/config";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;

export function timeAgo(timestamp: number, locale: Locale = "en"): string {
  const diff = Date.now() - timestamp;
  if (locale === "zh-CN") {
    if (diff < MINUTE) return "刚刚";
    if (diff < HOUR) return `${Math.floor(diff / MINUTE)} 分钟前`;
    if (diff < DAY) return `${Math.floor(diff / HOUR)} 小时前`;
    if (diff < WEEK) return `${Math.floor(diff / DAY)} 天前`;
    if (diff < MONTH) return `${Math.floor(diff / WEEK)} 周前`;
    const months = Math.floor(diff / MONTH);
    return months < 12 ? `${months} 个月前` : `${Math.floor(months / 12)} 年前`;
  }
  if (diff < MINUTE) return "just now";
  if (diff < HOUR) {
    const m = Math.floor(diff / MINUTE);
    return `${m}m ago`;
  }
  if (diff < DAY) {
    const h = Math.floor(diff / HOUR);
    return `${h}h ago`;
  }
  if (diff < WEEK) {
    const d = Math.floor(diff / DAY);
    return `${d}d ago`;
  }
  if (diff < MONTH) {
    const w = Math.floor(diff / WEEK);
    return `${w}w ago`;
  }
  // Derive years from whole 30-day months rather than from a separate 365-day
  // year: dividing a 365-day year by 30-day months leaves a 360-364 day gap
  // that rendered as "12mo ago".
  const months = Math.floor(diff / MONTH);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}
