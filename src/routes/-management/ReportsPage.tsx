import { Link } from "@tanstack/react-router";
import { useId } from "react";
import type { Doc } from "../../../convex/_generated/dataModel";
import { Button } from "../../components/ui/button";
import { useTranslation } from "../../i18n";
import { formatTimestamp, resolveOwnerParam, type ReportedSkillEntry } from "./managementShared";

export function ReportsPage({
  admin,
  items,
  reportCountLabel,
  search,
  summary,
  onChangeSearch,
  onHardDeleteSkill,
  onToggleSkillHidden,
}: {
  admin: boolean;
  items: ReportedSkillEntry[] | undefined;
  reportCountLabel: string;
  search: string;
  summary: string;
  onChangeSearch: (value: string) => void;
  onHardDeleteSkill: (skill: Doc<"skills">) => void;
  onToggleSkillHidden: (skill: Doc<"skills">) => void;
}) {
  const { t, locale } = useTranslation();
  const searchId = useId();

  return (
    <div className="management-view">
      <h2 className="section-title text-[1.2rem] m-0">{t("Reported skills")}</h2>
      <p className="section-subtitle m-0 mt-1">
        {t("Skills the community has flagged. Review each report and take action.")}
      </p>
      <div className="management-controls">
        <div className="management-control management-search">
          <label className="mono" htmlFor={searchId}>
            {t("Filter")}
          </label>
          <input
            id={searchId}
            type="search"
            placeholder={t("Search reported skills")}
            value={search}
            onChange={(event) => onChangeSearch(event.target.value)}
          />
        </div>
        <div className="management-count" role="status" aria-atomic="true">
          {summary}
        </div>
      </div>
      <div className="management-list">
        {!items ? (
          <div className="management-empty">{t("Loading reports…")}</div>
        ) : items.length === 0 ? (
          <div className="management-empty">{reportCountLabel}</div>
        ) : (
          items.map((entry) => {
            const { skill, latestVersion, owner, reports } = entry;
            const ownerParam = resolveOwnerParam(
              owner?.handle ?? null,
              owner?._id ?? skill.ownerUserId,
            );
            const skillTarget = `${ownerParam}/${skill.slug}`;
            const visibilityAction = skill.softDeletedAt ? "Restore" : "Hide";
            const reportEntries = reports ?? [];
            return (
              <div key={skill._id} className="management-item">
                <div className="management-item-main">
                  <Link to="/$owner/skills/$slug" params={{ owner: ownerParam, slug: skill.slug }}>
                    {skill.displayName}
                  </Link>
                  <div className="section-subtitle m-0">
                    <span className="wrap-anywhere">{skillTarget}</span> · v
                    {latestVersion?.version ?? "—"}
                    {" · "}
                    {t((skill.reportCount ?? 0) === 1 ? "{{count}} report" : "{{count}} reports", {
                      count: skill.reportCount ?? 0,
                    })}
                    {skill.lastReportedAt
                      ? t(" · last {{value0}}", {
                          value0: formatTimestamp(skill.lastReportedAt, locale),
                        })
                      : ""}
                  </div>
                  {reportEntries.length > 0 ? (
                    <div className="management-sublist">
                      {reportEntries.map((report) => (
                        <div
                          key={`${report.reporterId}-${report.createdAt}`}
                          className="management-report-item"
                        >
                          <span className="management-report-meta">
                            {formatTimestamp(report.createdAt, locale)}
                            {report.reporterHandle
                              ? t(" · @{{value0}}", { value0: report.reporterHandle })
                              : ""}
                          </span>
                          <span>{report.reason}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="section-subtitle m-0">{t("No report reasons yet.")}</div>
                  )}
                </div>
                <div className="management-actions">
                  <Button asChild>
                    <Link
                      to="/management"
                      aria-label={t("Manage {{value0}}", { value0: skillTarget })}
                      search={{
                        view: "skills",
                        skill: skill.slug,
                        plugin: undefined,
                      }}
                    >
                      {t("Manage")}
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    aria-label={t("{{value0}} {{value1}}", {
                      value0: t(visibilityAction),
                      value1: skillTarget,
                    })}
                    onClick={() => onToggleSkillHidden(skill)}
                  >
                    {t(visibilityAction)}
                  </Button>
                  {admin ? (
                    <Button
                      type="button"
                      variant="destructive"
                      aria-label={t("Hard delete {{value0}}", { value0: skillTarget })}
                      onClick={() => onHardDeleteSkill(skill)}
                    >
                      {t("Hard delete")}
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
