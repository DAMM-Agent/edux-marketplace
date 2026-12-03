import { useAction, useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { SearchInsightArgs, SearchInsightReport } from "../../../convex/lib/searchInsights";
import { REPORT_SCAN_BUDGET_EXCEEDED } from "../../../convex/lib/searchReportContract";
import type { FeaturedIntelligenceReportSchema } from "../../../packages/clawhub/src/schema/searchInsights";
import type {
  SearchReportRequest,
  SearchReportStatus,
} from "../../../packages/clawhub/src/schema/searchReports";
import { Button } from "../../components/ui/button";
import { useTranslation } from "../../i18n";
import { FeaturedEditorial } from "./FeaturedEditorial";
import { FeaturedRecommendations } from "./FeaturedRecommendations";
import { insightTime } from "./insightTime";

type FeaturedIntelligenceReport = typeof FeaturedIntelligenceReportSchema.infer;

export function SearchInsightsPage({ endDay }: { endDay?: number }) {
  const { t, locale } = useTranslation();
  const date = (value: number | null) => t(insightTime(value));
  const startReport = useMutation(api.searchReports.start);
  const getReport = useAction(api.searchReports.get);
  const [intelligence, setIntelligence] = useState<FeaturedIntelligenceReport | null>(null);
  const [artifactKind, setArtifactKind] = useState<"plugin" | "skill">("plugin");
  const [scope, setScope] = useState<SearchInsightArgs["scope"]>();
  const [source, setSource] = useState<SearchInsightArgs["source"]>();
  const [window, setWindow] = useState<7 | 30>(7);
  const [view, setView] = useState("all");
  const [refresh, setRefresh] = useState(0);
  const [loadedReport, setReport] = useState<SearchInsightReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [job, setJob] = useState<(SearchReportStatus & { requestKey: string }) | null>(null);
  const [now, setNow] = useState(Date.now);
  const windowEnd = endDay ?? new Date(now).setUTCHours(0, 0, 0, 0);
  const lastRequest = useRef<{ requestKey: string; reportId: string } | null>(null);
  const input = useMemo<SearchReportRequest>(
    () => ({
      view: view === "featured" ? "recommendations" : "demand",
      endDay: windowEnd,
      artifactKind,
      scope,
      source,
      window: view === "featured" ? 30 : window,
      ...(view === "featured"
        ? {}
        : {
            officialGap: view === "gaps" || view === "company",
            ...(view === "company" ? { intentKind: "company_product" as const } : {}),
          }),
    }),
    [windowEnd, artifactKind, scope, source, window, view],
  );
  const requestKey = JSON.stringify(input);
  const currentJob = job?.requestKey === requestKey ? job : null;
  const report = currentJob ? loadedReport : null;
  const status = useQuery(
    api.searchReports.status,
    currentJob
      ? {
          reportId: currentJob.reportId,
          now,
        }
      : "skip",
  );
  useEffect(() => {
    // Time alone does not invalidate a Convex query. Refresh expiry checks even
    // when an open report receives no further lifecycle updates.
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let active = true;
    setReport(null);
    setIntelligence(null);
    setError(null);
    setJob(null);
    setNow(Date.now());
    const previous = lastRequest.current;
    void startReport({
      ...input,
      ...(refresh > 0 && previous?.requestKey === requestKey
        ? { refreshOf: previous.reportId }
        : {}),
    })
      .then((value) => {
        if (!active) return;
        lastRequest.current = { requestKey, reportId: value.reportId };
        setJob({ ...value, requestKey });
      })
      .catch(() => {
        if (active) {
          // A refresh parent may expire during admission. The next explicit
          // attempt can use normal request deduplication after any lost response.
          lastRequest.current = null;
          setError("The report could not be started. Refresh to retry.");
        }
      });
    return () => {
      active = false;
    };
  }, [startReport, input, requestKey, refresh]);
  const reportId = currentJob?.reportId;
  const phase = status === null ? undefined : (status?.status ?? currentJob?.status);
  useEffect(() => {
    if (!reportId || phase !== "ready") return undefined;
    let active = true;
    void getReport({ reportId })
      .then((value) => {
        if (!active) return;
        if (value.status !== "ready") {
          setError(reportFailure(value.status, value.failureCode, source));
          return;
        }
        if (value.view === "recommendations") {
          setIntelligence(value.report);
          setReport(value.report.searchReport);
        } else setReport(value.report);
      })
      .catch(() => {
        if (active) setError("The completed report could not be loaded. Refresh to retry.");
      });
    return () => {
      // Changing filters stops this view from consuming a shared generation;
      // it does not cancel work another staff member may be waiting for.
      active = false;
    };
  }, [getReport, reportId, phase, source]);
  const failure =
    error ??
    (currentJob && status === null
      ? "This report is no longer available. Refresh to generate a new report."
      : null) ??
    (phase === "failed" || phase === "expired" || phase === "incomplete"
      ? reportFailure(phase, status?.failureCode ?? currentJob?.failureCode ?? null, source)
      : null);
  const loading = !failure && !report;
  const rows = report?.rows;
  return (
    <div className="search-insights">
      <header className="search-insights-header">
        <div>
          <h1>{t("ClawHub intelligence")}</h1>
          <p className="text-muted-foreground">
            {t(
              "Search demand, adoption trends and Featured recommendations for plugins and skills.",
            )}
          </p>
        </div>
        <Button
          variant="outline"
          disabled={loading}
          onClick={() => {
            if (status === null) lastRequest.current = null;
            setRefresh((value) => value + 1);
          }}
        >
          {t("Refresh")}
        </Button>
      </header>
      <div className="search-insights-controls">
        <label>
          {t("Catalog")}
          <select
            aria-label={t("Catalog")}
            value={artifactKind}
            onChange={(event) => setArtifactKind(event.target.value as "plugin" | "skill")}
          >
            <option value="plugin">{t("Plugins")}</option>
            <option value="skill">{t("Skills")}</option>
          </select>
        </label>
        <label>
          {t("Search scope")}
          <select
            aria-label={t("Search scope")}
            value={scope ?? "all"}
            onChange={(event) =>
              setScope(
                event.target.value === "all"
                  ? undefined
                  : (event.target.value as SearchInsightArgs["scope"]),
              )
            }
          >
            <option value="all">{t("All scopes")}</option>
            <option value="catalog">{t("Whole catalog")}</option>
            <option value="shelf">{t("Filtered shelf")}</option>
            <option value="legacy">{t("Scope unknown")}</option>
          </select>
        </label>
        <label>
          {t("Source")}
          <select
            aria-label={t("Source")}
            value={source ?? "all"}
            onChange={(event) =>
              setSource(
                event.target.value === "all"
                  ? undefined
                  : (event.target.value as SearchInsightArgs["source"]),
              )
            }
          >
            <option value="all">{t("Both sources")}</option>
            <option value="clawhub-web">{t("ClawHub web")}</option>
            <option value="openclaw-control-ui">{t("OpenClaw Control UI")}</option>
          </select>
        </label>
        <label>
          {t("Search evidence period")}
          <select
            aria-label={t("Search evidence period")}
            value={view === "featured" ? 30 : window}
            disabled={view === "featured"}
            onChange={(event) => setWindow(Number(event.target.value) as 7 | 30)}
          >
            <option value={7}>{t("Last 7 complete days")}</option>
            <option value={30}>{t("Last 30 complete days")}</option>
          </select>
        </label>
        <label>
          {t("View")}
          <select
            aria-label={t("View")}
            value={view}
            onChange={(event) => setView(event.target.value)}
          >
            <option value="all">{t("All demand")}</option>
            <option value="gaps">{t("Official gaps")}</option>
            <option value="company">{t("Company opportunities")}</option>
            <option value="featured">{t("Featured selection")}</option>
          </select>
        </label>
      </div>
      {view === "featured" ? (
        <FeaturedEditorial
          key={artifactKind}
          artifactKind={artifactKind}
          reportRevision={intelligence?.recommendations.lineup.editorialRevision}
        />
      ) : null}
      {failure ? <p role="alert">{t(failure)}</p> : null}
      {loading ? (
        <div role="status" aria-live="polite">
          <p>
            {phase === "ready"
              ? t("Checking current eligibility…")
              : phase === "running"
                ? view === "featured"
                  ? t("Analyzing ranking metrics and search context…")
                  : t("Analyzing search demand…")
                : t("Waiting to generate the report…")}
          </p>
          <p className="text-muted-foreground">
            {t(
              "Analysis runs in the background. You can change filters or leave this page while it finishes.",
            )}
          </p>
        </div>
      ) : null}
      {!failure && report ? (
        <>
          <p className="text-muted-foreground">
            {t("Report generated")} {date(status?.completedAt ?? currentJob?.completedAt ?? null)}
            {t(". Refresh to collect a new set of search-result associations.")}
          </p>
          <div className="search-insights-summary">
            <div>
              <strong>{report.totalSearches7d.toLocaleString(locale)}</strong>
              <span>{t("searches in 7 days")}</span>
            </div>
            <div>
              <strong>{report.sources7d["clawhub-web"].toLocaleString(locale)}</strong>
              <span>{t("ClawHub web")}</span>
            </div>
            <div>
              <strong>{report.sources7d["openclaw-control-ui"].toLocaleString(locale)}</strong>
              <span>{t("Control UI")}</span>
            </div>
            <div>
              <strong>{report.totalQueries.toLocaleString(locale)}</strong>
              <span>{t("matching queries")}</span>
            </div>
          </div>
          <p className="text-muted-foreground">
            {t("Completed UTC days before")} {date(report.window.endDay)}
            {t(". Aggregated through")} {date(report.coverage.dataThrough)}.
          </p>
          <p className="text-muted-foreground">
            {t("Collection started:")} {date(report.coverage.collectionStartedAt)}
            {t(". Earlier days have no collected history.")}
          </p>
          {report.coverage.gapStart !== null ? (
            <p role="status">
              {t("Incomplete coverage:")} {date(report.coverage.gapStart)} {t("to")}{" "}
              {date(report.coverage.gapEnd)}
              {t(". Expired raw searches cannot be recovered.")}
            </p>
          ) : null}
          <p className="text-muted-foreground">
            {t("Company classification:")} <strong>{t(report.classificationStatus)}</strong>
            {report.classificationRun
              ? t(" · {{value0}}/{{value1}} · processed {{value2}}", {
                  value0: report.classificationRun.model,
                  value1: report.classificationRun.modelVersion,
                  value2: date(report.classificationRun.processedAt),
                })
              : ". Available after a weekly rollup."}
            {report.classificationRun?.truncated
              ? t(" · capped shortlist; additional queries were not classified")
              : null}
          </p>
          <p className="text-muted-foreground">
            {t(
              "Official gaps count searches with no returned official result within the recorded scope. Only whole-catalog searches can identify company opportunities. Company intent is advisory (confidence ≥80%, at least 3 gap searches). Featured candidates require staff quality and security review. Trending is unchanged.",
            )}
          </p>
          {artifactKind === "skill" ? (
            <p className="text-muted-foreground">
              {t(
                "Skill collection covers manual global, Skills catalog, and homepage Featured, Official, and New searches on ClawHub web. Homepage Trending filters and OpenClaw skill search are not collected.",
              )}
            </p>
          ) : null}
          {view === "featured" && intelligence ? (
            <FeaturedRecommendations report={intelligence} />
          ) : (
            <>
              <section
                className="search-insights-table-wrap"
                aria-label={t("Search demand results")}
                tabIndex={0}
              >
                <table className="search-insights-table">
                  <thead>
                    <tr>
                      <th>{t("Query")}</th>
                      <th>{t("7 days")}</th>
                      <th>{t("Change")}</th>
                      <th>{t("30 days")}</th>
                      <th>{t("Official gaps · 7d")}</th>
                      <th>{t("Company intent")}</th>
                      <th>{t("Featured consideration")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows?.map((row) => (
                      <tr key={`${row.artifactKind}:${row.scope}:${row.query}`}>
                        <td>
                          <a href={row.searchUrl}>{row.query}</a>
                          <small>
                            {row.scope === "legacy"
                              ? t("Scope unknown")
                              : row.scope === "catalog"
                                ? t("Whole catalog")
                                : t("Filtered shelf")}
                          </small>
                        </td>
                        <td>{row.searches7d}</td>
                        <td>
                          {row.change7d >= 0 ? "+" : ""}
                          {row.change7d}
                          <small>
                            {row.changePercent === null
                              ? t("New")
                              : t("{{value0}}%", { value0: row.changePercent.toFixed(0) })}{" "}
                            {t("vs previous 7d")}
                          </small>
                        </td>
                        <td>{row.searches30d}</td>
                        <td>{row.officialGaps7d}</td>
                        <td>
                          {row.classification ? (
                            <>
                              {row.classification.companyProductName ??
                                row.classification.intentKind.replaceAll("_", " ")}
                              <small>
                                {(row.classification.confidence * 100).toFixed(0)}
                                {t("% confidence")}
                                {row.companyOpportunity ? t(" · opportunity") : ""}
                              </small>
                            </>
                          ) : (
                            t("Unavailable")
                          )}
                        </td>
                        <td>
                          {row.featuredCandidate ? (
                            <a href={row.featuredCandidate.url}>
                              {row.featuredCandidate.displayName}
                              <small>{row.featuredCandidate.version}</small>
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              {!rows?.length ? (
                <p role="status">
                  {t(
                    "No matching search demand yet. Collection starts with manually entered searches; there is no historical log backfill.",
                  )}
                </p>
              ) : null}
              {report.truncated ? (
                <p>
                  {t("Showing the top")} {report.rows.length} {t("of")} {report.totalQueries}{" "}
                  {t("queries. Narrow the filters to inspect more.")}
                </p>
              ) : null}
            </>
          )}
          <p className="text-muted-foreground">
            {t("Search-result associations checked:")} {date(report.metadataCheckedAt)}
            {t(
              ". These are current catalog results, not historical result snapshots. Raw searches expire after 30 days; daily totals after 13 months.",
            )}
          </p>
        </>
      ) : null}
    </div>
  );
}

function reportFailure(
  status: SearchReportStatus["status"],
  failureCode: string | null,
  source: SearchInsightArgs["source"],
) {
  if (status === "expired") return "This report has expired. Refresh to generate a new report.";
  if (status === "incomplete")
    return "Analysis ended without a usable report. Refresh to generate a new report.";
  // Refreshing reads the same rows and fails the same way. Source is the only
  // filter that narrows the scan; scope and view are applied after it.
  if (failureCode === REPORT_SCAN_BUDGET_EXCEEDED)
    return source
      ? "This source has more search data than one report can analyze. Refreshing will not help until the report limit is raised."
      : "This selection has more search data than one report can analyze. Choose a single source, then try again.";
  return "The report could not be completed. Refresh to retry.";
}
