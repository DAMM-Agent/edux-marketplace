import { Link } from "@tanstack/react-router";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { useTranslation } from "../../i18n";
import { hasOfficialBadge } from "../../lib/badges";
import { familyLabel } from "../../lib/packageLabels";
import { buildPluginDetailHref } from "../../lib/pluginRoutes";
import { ManagedMcpTools } from "./ManagedMcpTools";
import { formatTimestamp, type PluginByNameResult } from "./managementShared";

type PluginPackageId = NonNullable<NonNullable<PluginByNameResult>["package"]>["_id"];

export function PluginsPage({
  pluginSearch,
  selectedPlugin,
  selectedPluginName,
  onChangePluginSearch,
  onManagePlugin,
  onSetPackageBatch,
  isAdmin,
}: {
  pluginSearch: string;
  selectedPlugin: PluginByNameResult | undefined;
  selectedPluginName: string | undefined;
  onChangePluginSearch: (value: string) => void;
  onManagePlugin: () => void;
  onSetPackageBatch: (packageId: PluginPackageId, batch: "highlighted" | undefined) => void;
  isAdmin?: boolean;
}) {
  const { t, locale } = useTranslation();
  let lookupStatus = "";
  if (selectedPluginName) {
    if (selectedPlugin === undefined) lookupStatus = t("Loading plugin…");
    else if (!selectedPlugin?.package)
      lookupStatus = t('No plugin found for "{{name}}".', { name: selectedPluginName });
  }

  return (
    <div className="management-view">
      <h2 className="section-title text-[1.2rem] m-0">{t("Plugin tools")}</h2>
      <p className="section-subtitle m-0 mt-1">
        {t("Look up a plugin package to open its moderation tooling.")}
      </p>
      {isAdmin ? <ManagedMcpTools packageName={selectedPluginName} /> : null}
      <div className="management-controls">
        <label className="management-control management-search">
          <span className="mono">{t("Package")}</span>
          <input
            type="search"
            placeholder="@scope/plugin-name or package-name"
            value={pluginSearch}
            onChange={(event) => onChangePluginSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onManagePlugin();
              }
            }}
          />
        </label>
        <Button type="button" onClick={onManagePlugin} disabled={!pluginSearch.trim()}>
          {t("Manage")}
        </Button>
      </div>
      {selectedPluginName ? (
        <div className="section-subtitle mt-2">
          {t('Managing "')}
          {selectedPluginName}" ·{" "}
          <Link
            to="/management"
            search={{
              view: "plugins",
              skill: undefined,
              plugin: undefined,
            }}
          >
            {t("Clear selection")}
          </Link>
        </div>
      ) : null}
      <div className="management-list">
        {/* Keep the status mounted so assistive technology can announce text changes. */}
        <div role="status" className={lookupStatus ? "management-empty" : "sr-only"}>
          {lookupStatus}
        </div>
        {!selectedPluginName ? (
          <div className="management-empty">
            {t("Enter a plugin package name to open tooling here.")}
          </div>
        ) : selectedPlugin?.package ? (
          (() => {
            const plugin = selectedPlugin.package;
            const owner = selectedPlugin.owner;
            const latestRelease = selectedPlugin.latestRelease;
            const isFeatured = Boolean(selectedPlugin.highlighted);
            const pluginHref = buildPluginDetailHref(plugin.name, { ownerHandle: owner?.handle });

            return (
              <div key={plugin._id} className="management-item management-item-detail">
                <div className="management-item-main">
                  <Link to={pluginHref}>{plugin.displayName}</Link>
                  <div className="section-subtitle m-0">
                    {owner?.handle ? `@${owner.handle}` : t("unknown owner")} ·{" "}
                    {t(familyLabel(plugin.family))} · v{latestRelease?.version ?? "—"}{" "}
                    {t("· updated")} {formatTimestamp(plugin.updatedAt, locale)}
                    {plugin.softDeletedAt ? t(" · hidden") : ""}
                    {isFeatured ? t(" · featured") : ""}
                  </div>
                  <div className="management-tags">
                    <Badge>{plugin.channel}</Badge>
                    {hasOfficialBadge(
                      plugin.isOfficial,
                      owner?.kind === "org" && owner.official,
                    ) ? (
                      <Badge variant="official">{t("Official")}</Badge>
                    ) : null}
                    {plugin.runtimeId ? <Badge>{plugin.runtimeId}</Badge> : null}
                  </div>
                  <div className="management-sublist">
                    <div className="management-report-item">
                      <span className="management-report-meta">{t("Package name")}</span>
                      <span className="mono">{plugin.name}</span>
                    </div>
                    <div className="management-report-item">
                      <span className="management-report-meta">{t("Summary")}</span>
                      <span>{plugin.summary ?? t("No summary provided.")}</span>
                    </div>
                    <div className="management-report-item">
                      <span className="management-report-meta">{t("Featured state")}</span>
                      <span>
                        {isFeatured
                          ? t("Featured {{value0}}", {
                              value0: formatTimestamp(selectedPlugin.highlighted?.at ?? 0, locale),
                            })
                          : t("Not featured")}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="management-actions management-action-grid">
                  <Button asChild className="management-action-btn">
                    <Link to={pluginHref}>{t("View")}</Link>
                  </Button>
                  <Button
                    className="management-action-btn"
                    type="button"
                    onClick={() =>
                      onSetPackageBatch(plugin._id, isFeatured ? undefined : "highlighted")
                    }
                  >
                    {isFeatured ? t("Unfeature") : t("Feature")}
                  </Button>
                </div>
              </div>
            );
          })()
        ) : null}
      </div>
    </div>
  );
}
