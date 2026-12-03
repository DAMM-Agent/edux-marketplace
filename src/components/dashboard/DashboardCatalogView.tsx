import { Download, EyeOff } from "lucide-react";
import { Bot } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation, type Translate } from "../../i18n";
import { formatCompactStat } from "../../lib/numberFormat";
import { buildPluginDetailHref } from "../../lib/pluginRoutes";
import { presentationTitle } from "../../lib/presentationTitle";
import { buildTemplateDetailHref } from "../../lib/templateRoutes";
import { timeAgo } from "../../lib/timeAgo";
import { truncateText } from "../../lib/truncateText";
import {
  artifactStatusToScanStatus,
  packageArtifactStatus,
  skillArtifactStatus,
  type ArtifactDisplayStatus,
} from "../artifacts/artifactStatus";
import { MarketplaceIcon } from "../MarketplaceIcon";
import { auditVerdictMeterLevel, getScanStatusInfo } from "../securityAuditModel";
import { buildSkillHref } from "../skillDetailUtils";
import { skillVisibilityStatus } from "./artifactStatusLabels";
import { CatalogRowMenu } from "./CatalogRowMenu";
import type {
  DashboardCatalogItem,
  DashboardPackage,
  DashboardSkill,
  DashboardView,
} from "./types";

type DashboardCatalogViewProps = {
  items: DashboardCatalogItem[];
  view: DashboardView;
  ownerHandle: string;
  canManage: boolean;
};

export function DashboardCatalogView({
  items,
  view,
  ownerHandle,
  canManage,
}: DashboardCatalogViewProps) {
  if (view === "grid") {
    return (
      <div className="home-v2-listing-grid dashboard-catalog-grid">
        {items.map((item) =>
          item.kind === "skill" ? (
            <SkillGridCard key={`skill:${item.id}`} skill={item.data} ownerHandle={ownerHandle} />
          ) : (
            <PluginGridCard key={`plugin:${item.id}`} pkg={item.data} ownerHandle={ownerHandle} />
          ),
        )}
      </div>
    );
  }

  return (
    <div className="browse-list-stack">
      <div className="results-list">
        {items.map((item) =>
          item.kind === "skill" ? (
            <SkillListRow
              key={`skill:${item.id}`}
              item={item}
              skill={item.data}
              ownerHandle={ownerHandle}
              canManage={canManage}
            />
          ) : (
            <PluginListRow
              key={`plugin:${item.id}`}
              item={item}
              pkg={item.data}
              ownerHandle={ownerHandle}
              canManage={canManage}
            />
          ),
        )}
      </div>
    </div>
  );
}

function skillHrefs(
  skill: Extract<DashboardCatalogItem, { kind: "skill" }>["data"],
  ownerHandle: string,
) {
  const detailHref =
    skill.detailHref ??
    buildSkillHref(ownerHandle, skill.ownerPublisherId ?? skill.ownerUserId ?? null, skill.slug);
  return { detailHref };
}

function SkillListRow({
  item,
  skill,
  ownerHandle,
  canManage,
}: {
  item: DashboardCatalogItem;
  skill: Extract<DashboardCatalogItem, { kind: "skill" }>["data"];
  ownerHandle: string;
  canManage: boolean;
}) {
  const { t, locale } = useTranslation();

  const { detailHref } = skillHrefs(skill, ownerHandle);
  const visibility = skillVisibilityStatus(skill);
  return (
    <CatalogRow
      href={detailHref}
      kindLabel={t("Skill")}
      title={presentationTitle(skill.displayName, skill.slug)}
      version={skill.latestVersion?.version}
      titleAccessory={visibilityIcon(visibility.label, t)}
      secondary={t("Updated {{time}}", { time: timeAgo(skill.updatedAt, locale) })}
      status={skillArtifactStatus(skill)}
      downloads={skill.stats?.downloads ?? 0}
      downloadTitle={skillMetricSourceLabel(skill, t)}
      menu={<CatalogRowMenu item={item} ownerHandle={ownerHandle} canManage={canManage} />}
    />
  );
}

function PluginListRow({
  item,
  pkg,
  ownerHandle,
  canManage,
}: {
  item: DashboardCatalogItem;
  pkg: Extract<DashboardCatalogItem, { kind: "plugin" }>["data"];
  ownerHandle: string;
  canManage: boolean;
}) {
  const { t, locale } = useTranslation();

  return (
    <CatalogRow
      href={
        pkg.family === "template"
          ? buildTemplateDetailHref(pkg.name, ownerHandle)!
          : buildPluginDetailHref(pkg.name, { ownerHandle })
      }
      kindLabel={pkg.family === "template" ? "Template" : "Plugin"}
      title={presentationTitle(pkg.displayName, pkg.name)}
      version={pkg.latestVersion ?? pkg.latestRelease?.version}
      secondary={t("Updated {{time}}", { time: timeAgo(pkg.updatedAt, locale) })}
      status={packageArtifactStatus(pkg)}
      downloads={pkg.stats.downloads ?? 0}
      menu={<CatalogRowMenu item={item} ownerHandle={ownerHandle} canManage={canManage} />}
    />
  );
}

function CatalogRow({
  href,
  kindLabel,
  title,
  version,
  titleAccessory,
  secondary,
  status,
  downloads,
  downloadTitle,
  menu,
}: {
  href: string;
  kindLabel: string;
  title: string;
  version?: string | null;
  titleAccessory?: ReactNode;
  secondary: string;
  status: ArtifactDisplayStatus;
  downloads: number;
  downloadTitle?: string;
  menu: ReactNode;
}) {
  const { t, locale } = useTranslation();

  return (
    <div className="skill-list-item skill-list-item-with-taxonomy dashboard-catalog-row">
      <a
        href={href}
        className="dashboard-catalog-row-link"
        aria-label={t("Open {{value1}}", { value1: title })}
      />
      <div className="skill-list-item-body">
        <div className="skill-list-item-main">
          <span className="skill-list-item-name">{title}</span>
          {version ? <span className="dashboard-catalog-version">v{version}</span> : null}
          {titleAccessory}
        </div>
        <p className="skill-list-item-summary dashboard-catalog-row-secondary">
          <span className="dashboard-catalog-kind-inline">{t(kindLabel)}</span>
          <span aria-hidden="true"> · </span>
          {secondary}
        </p>
      </div>
      <div className="dashboard-catalog-review" aria-label={t("Review trend")}>
        <SecurityAuditMiniStatus status={status} />
      </div>
      <div className="skill-list-item-meta">
        <span
          className="dashboard-catalog-downloads"
          title={
            downloadTitle ??
            t(downloads === 1 ? "{{count}} download" : "{{count}} downloads", { count: downloads })
          }
        >
          <Download size={14} aria-hidden="true" />
          <span aria-hidden="true">{formatCompactStat(downloads, locale)}</span>
          <span className="sr-only">
            {t(downloads === 1 ? "{{count}} download" : "{{count}} downloads", {
              count: downloads,
            })}
          </span>
        </span>
      </div>
      {menu}
    </div>
  );
}

function SecurityAuditMiniStatus({ status }: { status: ArtifactDisplayStatus }) {
  const { t } = useTranslation();

  const scanStatus = artifactStatusToScanStatus(status);
  const statusInfo = getScanStatusInfo(scanStatus);
  return (
    <div className="dashboard-mini-audit security-audit-sidebar-value-row" aria-hidden="true">
      <span className="security-audit-sidebar-verdict" data-status={scanStatus}>
        {status.label === "Review" ? t("Needs review") : t(status.label || statusInfo.label)}
      </span>
      <span className="security-audit-meter" data-level={auditVerdictMeterLevel(scanStatus)}>
        <span />
        <span />
        <span />
      </span>
    </div>
  );
}

function skillMetricSourceLabel(skill: DashboardSkill, t: Translate) {
  const sources = skill.metricSources;
  const downloads = skill.stats?.downloads ?? 0;
  if (!sources) {
    return t(downloads === 1 ? "{{count}} download" : "{{count}} downloads", { count: downloads });
  }
  const externalMetrics = [
    sources.skillsShInstalls === null
      ? t("skills.sh lifetime installs unavailable")
      : t("{{count}} skills.sh lifetime installs", { count: sources.skillsShInstalls }),
    sources.githubStars === null
      ? t("GitHub stars unavailable")
      : t("{{count}} GitHub stars", { count: sources.githubStars }),
  ];
  return t(
    "{{downloads}} ClawHub downloads. {{external}}. {{installs}} OpenClaw installs; {{bookmarks}} bookmarks.",
    {
      downloads: sources.clawHubDownloads,
      external: externalMetrics.join("; "),
      installs: sources.openClawInstallsAllTime,
      bookmarks: sources.bookmarks,
    },
  );
}

function visibilityIcon(label: string, t: Translate) {
  if (label !== "Hidden" && label !== "Removed") return undefined;
  const description = t(
    label === "Hidden" ? "Hidden from public catalog" : "Removed from public catalog",
  );
  return (
    <span className="dashboard-catalog-title-icon" title={description}>
      <EyeOff size={13} aria-hidden="true" />
      <span className="sr-only">{description}</span>
    </span>
  );
}

function SkillGridCard({ skill, ownerHandle }: { skill: DashboardSkill; ownerHandle: string }) {
  const { t } = useTranslation();

  const { detailHref } = skillHrefs(skill, ownerHandle);
  return (
    <DashboardCatalogGridCard
      href={detailHref}
      title={presentationTitle(skill.displayName, skill.slug)}
      summary={skill.summary}
      summaryFallback={t("Agent-ready skill pack.")}
      icon={
        <MarketplaceIcon
          kind="skill"
          label={presentationTitle(skill.displayName, skill.slug)}
          imageUrl={skill.icon}
          skill={skill}
          size="sm"
        />
      }
      kindLabel={t("Skill")}
      status={skillArtifactStatus(skill)}
      downloads={skill.stats?.downloads ?? 0}
      downloadTitle={skillMetricSourceLabel(skill, t)}
      updatedAt={skill.updatedAt}
    />
  );
}

function PluginGridCard({ pkg, ownerHandle }: { pkg: DashboardPackage; ownerHandle: string }) {
  const { t } = useTranslation();

  return (
    <DashboardCatalogGridCard
      href={
        pkg.family === "template"
          ? buildTemplateDetailHref(pkg.name, ownerHandle)!
          : buildPluginDetailHref(pkg.name, { ownerHandle })
      }
      title={presentationTitle(pkg.displayName, pkg.name)}
      summary={pkg.summary}
      summaryFallback={
        pkg.family === "template"
          ? t("An agent template for OpenClaw.")
          : t("Gateway plugin for OpenClaw workflows.")
      }
      icon={
        pkg.family === "template" ? (
          <Bot size={20} aria-hidden="true" />
        ) : (
          <MarketplaceIcon
            kind="plugin"
            label={presentationTitle(pkg.displayName, pkg.name)}
            imageUrl={pkg.icon}
            size="sm"
          />
        )
      }
      kindLabel={pkg.family === "template" ? "Template" : "Plugin"}
      status={packageArtifactStatus(pkg)}
      downloads={pkg.stats.downloads ?? 0}
      updatedAt={pkg.updatedAt}
    />
  );
}

function DashboardCatalogGridCard({
  href,
  title,
  summary,
  summaryFallback,
  icon,
  kindLabel,
  status,
  downloads,
  downloadTitle,
  updatedAt,
}: {
  href: string;
  title: string;
  summary?: string | null;
  summaryFallback: string;
  icon: ReactNode;
  kindLabel: string;
  status: ArtifactDisplayStatus;
  downloads: number;
  downloadTitle?: string;
  updatedAt: number;
}) {
  const { t, locale } = useTranslation();

  return (
    <a href={href} className="home-v2-listing-card dashboard-catalog-grid-card">
      <span className="dashboard-catalog-grid-card-kind">{t(kindLabel)}</span>
      <div className="home-v2-listing-card-head">
        <span className="home-v2-listing-card-icon" aria-hidden="true">
          {icon}
        </span>
        <div className="home-v2-listing-card-id">
          <span className="home-v2-listing-card-name">{truncateText(title, 40)}</span>
          <span className="dashboard-catalog-grid-card-updated">{timeAgo(updatedAt, locale)}</span>
        </div>
      </div>
      <p className="home-v2-listing-card-summary">
        {truncateText(summary?.trim() || t(summaryFallback), 80)}
      </p>
      <div
        className="home-v2-listing-card-stats dashboard-catalog-grid-card-stats"
        aria-label={t("Catalog activity")}
      >
        <span className="dashboard-catalog-grid-card-scan">
          <SecurityAuditMiniStatus status={status} />
        </span>
        <span
          className="dashboard-catalog-grid-card-downloads"
          title={
            downloadTitle ??
            t(downloads === 1 ? "{{count}} download" : "{{count}} downloads", { count: downloads })
          }
        >
          <Download size={13} aria-hidden="true" />
          <span aria-hidden="true">{formatCompactStat(downloads, locale)}</span>
          <span className="sr-only">
            {t(downloads === 1 ? "{{count}} download" : "{{count}} downloads", {
              count: downloads,
            })}
          </span>
        </span>
      </div>
    </a>
  );
}
