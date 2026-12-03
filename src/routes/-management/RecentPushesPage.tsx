import { Link } from "@tanstack/react-router";
import { Button } from "../../components/ui/button";
import { useTranslation } from "../../i18n";
import {
  formatShortTimestamp,
  resolveOwnerParam,
  type RecentVersionEntry,
} from "./managementShared";

export function RecentPushesPage({
  recentVersions,
}: {
  recentVersions: RecentVersionEntry[] | undefined;
}) {
  const { t, locale } = useTranslation();
  return (
    <div className="management-view">
      <h2 className="section-title text-[1.2rem] m-0">{t("Recent pushes")}</h2>
      <p className="section-subtitle m-0 mt-1">
        {t("The latest skill versions published across ClawHub.")}
      </p>
      <div className="management-list">
        {!recentVersions ? (
          <div className="management-empty">{t("Loading recent pushes…")}</div>
        ) : recentVersions.length === 0 ? (
          <div className="management-empty">{t("No recent versions.")}</div>
        ) : (
          recentVersions.map((entry) => (
            <div key={entry.version._id} className="management-item">
              <div className="management-item-main">
                <strong>{entry.skill?.displayName ?? t("Unknown skill")}</strong>
                <div className="section-subtitle m-0">
                  v{entry.version.version} · @
                  {entry.owner?.handle ?? entry.owner?.name ?? t("user")} ·{" "}
                  {formatShortTimestamp(entry.version._creationTime, locale)}
                </div>
              </div>
              <div className="management-actions">
                {entry.skill ? (
                  <Button asChild>
                    <Link
                      to="/management"
                      aria-label={t("Manage skill: {{value0}} ({{value1}}), v{{value2}} push", {
                        value0: entry.skill.displayName,
                        value1: entry.skill.slug,
                        value2: entry.version.version,
                      })}
                      search={{
                        view: "skills",
                        skill: entry.skill.slug,
                        plugin: undefined,
                      }}
                    >
                      {t("Manage skill")}
                    </Link>
                  </Button>
                ) : null}
                {entry.skill ? (
                  <Button asChild>
                    <Link
                      to="/$owner/skills/$slug"
                      aria-label={t("View public page: {{value0}} ({{value1}}), v{{value2}} push", {
                        value0: entry.skill.displayName,
                        value1: entry.skill.slug,
                        value2: entry.version.version,
                      })}
                      params={{
                        owner: resolveOwnerParam(
                          entry.owner?.handle ?? null,
                          entry.owner?._id ?? entry.skill.ownerUserId,
                        ),
                        slug: entry.skill.slug,
                      }}
                    >
                      {t("View public page")}
                    </Link>
                  </Button>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
