import type { FeaturedIntelligenceReportSchema } from "../../../packages/clawhub/src/schema/searchInsights";
import { useTranslation, type Translate } from "../../i18n";
import { insightTime } from "./insightTime";

type Report = typeof FeaturedIntelligenceReportSchema.infer;
type Candidate = Report["recommendations"]["lineup"]["proposed"][number];
const reasonLabels: Record<string, string> = {
  "discovery-excluded:channels": "Channels require an explicit Featured selection",
  "discovery-excluded:models": "Model providers require an explicit Featured selection",
  "discovery-excluded:agent-runtimes": "Agent runtimes belong in setup and direct browsing",
  "no-public-version": "No public version",
  "security-not-clean": "Security review is not clean",
  "not-installable": "Not installable",
  "not-in-public-catalog": "Not in the public catalog",
  "external-no-feature-owner": "External skill; ClawHub cannot publish its Featured badge",
  "outside-proposed-set": "Outside this proposed selection; this is not a safety finding",
};
function reasons(values: string[], t: Translate) {
  return values.map((value) => t(reasonLabels[value] ?? value)).join("; ");
}

function CandidateCard({ candidate }: { candidate: Candidate }) {
  const { t, locale } = useTranslation();
  const date = (value: number | null) => t(insightTime(value));
  const evidence = candidate.adoption;
  const downloads = evidence?.source === "package-daily-downloads";
  const metricLabel = downloads ? t("metered ClawHub downloads") : t("recorded installs");
  const count30d = downloads ? evidence.downloads30d : evidence?.installs30d;
  const count7d = downloads ? evidence.downloads7d : evidence?.installs7d;
  return (
    <article className="featured-recommendation-card" data-slot={candidate.slot + 1}>
      <div>
        <small>
          {t("Slot")} {candidate.slot + 1} ·{" "}
          {candidate.selectionBasis === "editorial"
            ? t("Editorial")
            : downloads
              ? t("Metered ClawHub downloads")
              : t("Recorded installs")}
        </small>
        <h3>
          <a href={candidate.url}>{candidate.displayName}</a>
        </h3>
        <span>
          {candidate.change === "retain" ? t("Retain") : t("Add")} ·{" "}
          {candidate.version ?? t("Version unavailable")}
        </span>
      </div>
      <p>{candidate.summary ?? t("Review the published artifact for its workflow and quality.")}</p>
      <p>{candidate.reason}</p>
      <p>
        {t("Category:")}{" "}
        {candidate.category ? t(candidate.category) : t("Uncategorized — review coverage")}
      </p>
      {candidate.adoption ? (
        <div className="featured-install-evidence">
          <strong>
            {count30d?.toLocaleString(locale)}{" "}
            <span>{t("{{metric}} / 30 days", { metric: t(metricLabel) })}</span>
          </strong>
          <p>
            {count7d?.toLocaleString(locale)} {t("in the final 7 days ·")}{" "}
            {downloads ? t("download") : t("install")} {t("rank #")}
            {candidate.adoption.rank}
          </p>
          <details>
            <summary>{t("Counts, periods and source")}</summary>
            <p>
              {t("30 days:")} {date(candidate.adoption.periodStart)} {t("inclusive to")}{" "}
              {date(candidate.adoption.periodEnd)} {t("exclusive.")}
            </p>
            <p>
              {t("Final 7 days:")} {date(candidate.adoption.periodStart7d)} {t("inclusive to")}{" "}
              {date(candidate.adoption.periodEnd)} {t("exclusive.")}
            </p>
            <small>
              {t("Read")} {date(candidate.adoption.generatedAt)} · {candidate.adoption.source} ·{" "}
              {candidate.adoption.rankingVersion}
            </small>
            <small>
              {t("Snapshot")} {candidate.adoption.snapshotId}
            </small>
            {candidate.adoption.importedRows > 0 ? (
              <p>
                {candidate.adoption.importedRows} {t("imported aggregate rows ·")}{" "}
                {candidate.adoption.importDatasetVersions.join(", ")}
              </p>
            ) : null}
          </details>
        </div>
      ) : (
        <p>
          {t("No ranking evidence in this report. Editorial membership does not imply adoption.")}
        </p>
      )}
    </article>
  );
}

export function FeaturedRecommendations({ report }: { report: Report }) {
  const { t } = useTranslation();
  const date = (value: number | null) => t(insightTime(value));
  const { recommendations, adoption } = report;
  const lineup = recommendations.lineup;
  const catalog = report.searchReport.artifactKind === "plugin" ? "plugins" : "skills";
  const plugins = catalog === "plugins";
  const telemetry = lineup.proposed.filter((candidate) => candidate.selectionBasis === "telemetry");
  const selectedBySlot = new Map(lineup.proposed.map((candidate) => [candidate.slot, candidate]));
  return (
    <section aria-labelledby="featured-recommendations-title">
      <h2 id="featured-recommendations-title">{t("Featured recommendations")}</h2>
      <p>
        {lineup.proposed.length} {t("ready of")} {lineup.targetSize} {t(catalog)} ·{" "}
        {lineup.pendingCount} {t("pending reservations ·")} {lineup.telemetryShortfall}{" "}
        {t("open telemetry places.")}
      </p>
      <p>
        {plugins
          ? t("The eight automatic plugin slots rank eligible entries by metered ClawHub downloads")
          : t("Eligible skills rank by recorded installs")}{" "}
        {t(
          "over 30 completed UTC days, then the same metric in the final seven days, then stable identity. Search-result associations, publisher status and current Featured membership add no ranking bonus.",
        )}
      </p>
      <p>
        {t(
          "Review usefulness, quality, security and category coverage before approving publication. This report does not publish Featured changes.",
        )}{" "}
        {plugins
          ? t(
              "Downloads measure ClawHub activity, not unique users or successful installs; npm traffic is separate.",
            )
          : t(
              "Recorded installs are events, not unique users or proof of successful runtime installation.",
            )}
      </p>
      {lineup.staleEditorial ? (
        <p role="alert">
          {t("Editorial choices changed from revision")} {lineup.editorialRevision} {t("to")}{" "}
          {lineup.currentEditorialRevision}
          {t(". Refresh this report before approving a selection.")}
        </p>
      ) : null}
      <p className="text-muted-foreground">
        {t("Adoption:")} {t(adoption.status)}. {date(adoption.periodStart)} {t("inclusive to")}{" "}
        {date(adoption.periodEnd)} {t("exclusive. Read")} {date(adoption.generatedAt)}
        {t(". Inspected")} {adoption.inspectedItems} {t("of")} {adoption.totalItems}{" "}
        {t("identities across")} {adoption.scannedRows} {t("daily rows")}
        {adoption.truncated
          ? t("; additional candidates remain outside the inspected metadata")
          : ""}
        {t(". Current eligibility checked")}
        {date(report.metadataCheckedAt)}.
      </p>
      <p className="text-muted-foreground">
        {t("Aggregate scan started")} {date(adoption.collectionStartedAt)}
        {t(
          ". Search intelligence remains separate demand and gap evidence; current search-result associations do not establish demand for an individual artifact.",
        )}
      </p>
      <p>
        {lineup.proposed.filter((candidate) => candidate.change === "retain").length}{" "}
        {t("retained ·")} {lineup.proposed.filter((candidate) => candidate.change === "add").length}{" "}
        {t("additions ·")} {lineup.removals.length} {t("removals proposed.")}
      </p>
      {lineup.reservedSlots > 0 ? (
        <>
          <h3>
            {t("Editorial slots ·")} {lineup.reservedSlots} {t("reserved")}
          </h3>
          <p>
            {t(
              "Manual choices remain in order when recommendations are recomputed. Pending reservations stay visible here and are omitted from public cards.",
            )}
          </p>
          <div className="featured-recommendations-grid">
            {lineup.reservations.map((reservation) => {
              const candidate = selectedBySlot.get(reservation.slot);
              return candidate ? (
                <CandidateCard key={reservation.slot} candidate={candidate} />
              ) : (
                <article
                  className="featured-recommendation-card is-pending"
                  key={reservation.slot}
                  data-slot={reservation.slot + 1}
                >
                  <small>
                    {t("Slot")} {reservation.slot + 1} {t("· Editorial · Pending")}
                  </small>
                  <h3>{reservation.displayName ?? t("Unassigned editorial slot")}</h3>
                  {reservation.name ? <span>{reservation.name}</span> : null}
                  <p>{reservation.reason ?? t("Reserved for an editorial choice.")}</p>
                  <p>
                    {reasons(reservation.pendingReasons, t) ||
                      t("No eligible public artifact selected")}
                  </p>
                  <small>{t("No public card. Telemetry will not replace this reservation.")}</small>
                </article>
              );
            })}
          </div>
        </>
      ) : null}
      <h3>
        {plugins ? t("Download-ranked selection") : t("Install-ranked selection")} ·{" "}
        {telemetry.length} {t("of")} {lineup.telemetryTarget}
      </h3>
      <div className="featured-recommendations-grid">
        {telemetry.map((candidate) => (
          <CandidateCard key={candidate.id} candidate={candidate} />
        ))}
      </div>
      {lineup.telemetryShortfall > 0 ? (
        <p role="status">
          {lineup.telemetryShortfall}{" "}
          {t(
            "open telemetry places. We do not pad the selection with ineligible entries or missing",
          )}{" "}
          {plugins ? t("download") : t("install")} {t("evidence.")}
        </p>
      ) : null}
      {lineup.removals.length > 0 ? (
        <details>
          <summary>
            {t("Proposed removals (")}
            {lineup.removals.length})
          </summary>
          <ul>
            {lineup.removals.map((item) => (
              <li key={item.id}>
                <a href={item.url}>{item.displayName}</a>: {reasons(item.reasons, t)}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <details>
        <summary>
          {t("Current Featured baseline (")}
          {lineup.baseline.length})
        </summary>
        <ol>
          {lineup.baseline.map((item) => (
            <li key={item.id}>
              {item.id} {t("· version")} {item.version ?? t("unavailable")} {t("· Featured")}{" "}
              {date(item.featuredAt)}
            </li>
          ))}
        </ol>
      </details>
      <p className="text-muted-foreground">
        {recommendations.totalCandidates} {t("eligible candidates;")}{" "}
        {recommendations.omittedCandidates} {t("outside the displayed candidate detail.")}
      </p>
      {recommendations.excluded.length > 0 ? (
        <details>
          <summary>
            {recommendations.excluded.length} {t("excluded from the shortlist")}
          </summary>
          <ul>
            {recommendations.excluded.map((item) => (
              <li key={item.id}>
                <a href={item.url}>{item.displayName}</a>: {reasons(item.reasons, t)}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
