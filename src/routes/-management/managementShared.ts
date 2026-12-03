import { translate, type Translate } from "../../i18n/translate";

const english: Translate = (key, values) => translate("en", key, values);

import type { FunctionReturnType } from "convex/server";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { getUserFacingConvexError } from "../../lib/convexError";

export const SKILL_AUDIT_LOG_LIMIT = 10;
export const USER_BAN_REASON_MAX_LENGTH = 500;

export type ManagementUserListResult = FunctionReturnType<typeof api.users.list>;
export type SkillBySlugResult = FunctionReturnType<typeof api.skills.getBySlugForStaff>;
export type PluginByNameResult = FunctionReturnType<typeof api.packages.getByNameForStaff>;
export type RecentVersionEntry = FunctionReturnType<typeof api.skills.listRecentVersions>[number];
export type ReportedSkillEntry = FunctionReturnType<typeof api.skills.listReportedSkills>[number];
export type DuplicateCandidateEntry = FunctionReturnType<
  typeof api.skills.listDuplicateCandidates
>[number];
export type ManagementUserSummary = ManagementUserListResult["items"][number];

export type PublisherAbuseReviewDashboard = FunctionReturnType<
  typeof api.publisherAbuse.listReviewDashboard
>;
export type PublisherAbuseSignalEntry = FunctionReturnType<
  typeof api.publisherAbuse.listSignalsPage
>["page"][number];
export type PublisherAbuseReviewDetail = FunctionReturnType<
  typeof api.publisherAbuse.getReviewNominationDetail
>;
export type PublisherAbuseReviewItem = NonNullable<PublisherAbuseReviewDetail>["item"];
export type PublisherAbuseReviewScore = NonNullable<PublisherAbuseReviewItem["latestScore"]>;
export type PublisherAbuseTab =
  | "potential_ban_candidate"
  | "review"
  | "all_pending"
  | "resolved"
  | "signals";
export const MANAGEMENT_VIEW_LABELS = {
  downloads: "Template downloads",
  "search-insights": "Search intelligence",
  overview: "Overview",
  abuse: "Publisher abuse",
  reports: "Content reports",
  users: "Users",
  publishers: "Publishers",
  skills: "Skills",
  plugins: "Plugins",
  promotions: "Promotions",
  duplicates: "Duplicate candidates",
  recent: "Recent pushes",
  audit: "Audit log",
  system: "System",
  settings: "Settings",
} as const;

export type ManagementView = keyof typeof MANAGEMENT_VIEW_LABELS;

export type PromotionEntry = FunctionReturnType<typeof api.promotions.listForStaff>["page"][number];
export type PromotionStatus = PromotionEntry["status"];
export type PromotionInput = Omit<
  PromotionEntry,
  | "_id"
  | "_creationTime"
  | "status"
  | "createdByUserId"
  | "updatedByUserId"
  | "createdAt"
  | "updatedAt"
>;

export type ManagementOwnerOption = {
  userId: Id<"users">;
  label: string;
};

export function resolveOwnerParam(
  handle: string | null | undefined,
  ownerId?: Id<"users"> | Id<"publishers">,
) {
  return handle?.trim().toLowerCase() || (ownerId ? String(ownerId) : "unknown");
}

export function formatTimestamp(value: number, locale = "en") {
  return new Date(value).toLocaleString(locale);
}

export function formatShortTimestamp(value: number, locale = "en") {
  return new Date(value).toLocaleString(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatWholeNumber(value: number | null | undefined, locale = "en") {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(locale).format(Math.round(value));
}

export function formatRatio(value: number | null | undefined, locale = "en") {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: value < 1 ? 2 : 1,
    minimumFractionDigits: value < 1 ? 2 : 0,
  }).format(value);
}

export function formatPercent(value: number | null | undefined, locale = "en") {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatScore(value: number, locale = "en") {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}

export function formatMutationError(error: unknown) {
  return getUserFacingConvexError(error, "Request failed.");
}

export function formatManagementUserLabel(
  user: ManagementUserSummary | null | undefined,
  fallbackId?: string | null,
) {
  if (user?.handle?.trim()) return `@${user.handle.trim()}`;
  if (user?.displayName?.trim()) return user.displayName.trim();
  if (user?.name?.trim()) return user.name.trim();
  if (fallbackId?.trim()) return fallbackId.trim();
  return "unknown user";
}

export function formatAuditActionLabel(action: string, metadata?: unknown, t: Translate = english) {
  const record = asAuditMetadataRecord(metadata);
  if (action === "skill.manual_override.set") {
    const verdict = typeof record?.verdict === "string" ? record.verdict : "unknown";
    return t("Override set to {{verdict}}", { verdict: t(formatVerdictLabel(verdict)) });
  }
  if (action === "skill.manual_override.clear") {
    return t("Override cleared");
  }
  if (action === "skill.owner.change") {
    return t("Owner changed");
  }
  if (action === "skill.duplicate.set") {
    return t("Duplicate target set");
  }
  if (action === "skill.duplicate.clear") {
    return t("Duplicate target cleared");
  }
  if (action === "skill.auto_hide") {
    return t("Skill auto-hidden");
  }
  if (action === "skill.hard_delete") {
    return t("Skill hard-deleted");
  }
  if (action.startsWith("skill.transfer.")) {
    return t("Transfer {{action}}", {
      action: action.slice("skill.transfer.".length).replaceAll("_", " "),
    });
  }
  if (action.startsWith("skill.")) {
    return action.slice("skill.".length).replaceAll(".", " ").replaceAll("_", " ");
  }
  return action.replaceAll(".", " ").replaceAll("_", " ");
}

export function formatAuditMetadataSummary(
  action: string,
  metadata?: unknown,
  t: Translate = english,
) {
  const record = asAuditMetadataRecord(metadata);
  if (!record) return null;

  if (action === "skill.manual_override.set") {
    const note = typeof record.note === "string" ? record.note.trim() : "";
    if (note) return note;
    const previousVerdict =
      typeof record.previousVerdict === "string" ? record.previousVerdict : null;
    return previousVerdict
      ? t("Previous verdict: {{verdict}}", { verdict: t(formatVerdictLabel(previousVerdict)) })
      : null;
  }

  if (action === "skill.manual_override.clear") {
    const note = typeof record.note === "string" ? record.note.trim() : "";
    if (note) return note;
    const previousVerdict =
      typeof record.previousVerdict === "string" ? record.previousVerdict : null;
    return previousVerdict
      ? t("Previous override verdict: {{verdict}}", {
          verdict: t(formatVerdictLabel(previousVerdict)),
        })
      : null;
  }

  if (action === "skill.owner.change") {
    const from = typeof record.from === "string" ? record.from : null;
    const to = typeof record.to === "string" ? record.to : null;
    if (from || to)
      return t("from {{from}} to {{to}}", { from: from ?? t("unknown"), to: to ?? t("unknown") });
  }

  if (action === "skill.duplicate.set") {
    return typeof record.canonicalSlug === "string"
      ? t("Canonical skill: {{slug}}", { slug: record.canonicalSlug })
      : null;
  }

  if (action === "skill.duplicate.clear") {
    return t("Canonical skill cleared.");
  }

  if (action === "skill.auto_hide") {
    return typeof record.reportCount === "number"
      ? t("{{count}} active reports", { count: record.reportCount })
      : null;
  }

  if (action === "skill.hard_delete") {
    return typeof record.slug === "string"
      ? t("Deleted slug: {{slug}}", { slug: record.slug })
      : null;
  }

  if (typeof record.note === "string" && record.note.trim()) {
    return record.note.trim();
  }
  if (typeof record.reason === "string" && record.reason.trim()) {
    return record.reason.trim();
  }
  return null;
}

function asAuditMetadataRecord(metadata: unknown) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return null;
  return metadata as Record<string, unknown>;
}

function formatVerdictLabel(verdict: string) {
  return verdict === "clean" ? "okay" : verdict;
}
