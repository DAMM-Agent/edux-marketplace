import type { NormalizedSecurityStatus } from "clawhub-schema/securityAudit";
import { useTranslation } from "../i18n";
import { CatalogDetailFact, useCatalogDateFormatter } from "./CatalogDetailLayout";

const verdicts = {
  clean: { label: "Clean", bars: 3 },
  suspicious: { label: "Review", bars: 2 },
  malicious: { label: "Blocked", bars: 1 },
  pending: { label: "Pending", bars: 0 },
  error: { label: "Error", bars: 0 },
} satisfies Record<NormalizedSecurityStatus, { label: string; bars: number }>;

// Counterpart of Control UI's ClawHubSkillPage (discovered, not installed skills).
export function SkillCatalogFacts({
  status,
  auditHref,
  version,
  updatedAt,
  license,
  platforms,
}: {
  status?: NormalizedSecurityStatus | null;
  auditHref?: string;
  version?: string;
  updatedAt?: number | null;
  license?: string | null;
  platforms?: string[];
}) {
  const { t } = useTranslation();

  const dateFormatter = useCatalogDateFormatter();
  const date = typeof updatedAt === "number" ? new Date(updatedAt) : null;
  const updated = date && Number.isFinite(date.valueOf()) ? date : null;
  const verdict = status && verdicts[status];
  // Registry snapshots no longer carry a VirusTotal URL. Preserve the local audit
  // destination on the verdict itself without implying an external report exists.
  const Score = auditHref ? "a" : "span";
  if (!verdict && !version && !updated && !license && !platforms?.length) return null;
  return (
    <div className="catalog-detail__facts" role="group" aria-label={t("Skill metadata")}>
      {verdict && (
        <CatalogDetailFact label={t("Security check")} wide>
          <Score
            className="skill-catalog-security-score"
            href={auditHref}
            aria-label={auditHref ? `Full security report: ${t(verdict.label)}` : undefined}
            title={auditHref ? t("Full security report") : undefined}
          >
            <span>{t(verdict.label)}</span>
            <span className="security-audit-meter" data-level={verdict.bars} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </Score>
        </CatalogDetailFact>
      )}
      {version && <CatalogDetailFact label={t("Version")}>{version}</CatalogDetailFact>}
      {updated && (
        <CatalogDetailFact label={t("Updated")}>
          <time dateTime={updated.toISOString()}>{dateFormatter.format(updated)}</time>
        </CatalogDetailFact>
      )}
      {license && <CatalogDetailFact label={t("License")}>{license}</CatalogDetailFact>}
      {platforms?.length ? (
        <CatalogDetailFact label={t("Platforms")}>
          {platforms.map((os) => (
            <span className="skill-catalog-chip" key={os}>
              {os}
            </span>
          ))}
        </CatalogDetailFact>
      ) : null}
    </div>
  );
}
