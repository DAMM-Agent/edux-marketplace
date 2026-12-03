import { Link } from "@tanstack/react-router";
import { Button } from "../../components/ui/button";
import { useTranslation } from "../../i18n";
import { resolveOwnerParam, type DuplicateCandidateEntry } from "./managementShared";

type DuplicateSkillId = DuplicateCandidateEntry["skill"]["_id"];

function getSkillReference({ skill, owner }: Pick<DuplicateCandidateEntry, "skill" | "owner">) {
  const ownerParam = resolveOwnerParam(owner?.handle, owner?._id ?? skill.ownerUserId);
  const address = `@${ownerParam}/${skill.slug}`;
  return {
    address,
    displayName: skill.displayName,
    label: `${skill.displayName} (${address})`,
    ownerParam,
    slug: skill.slug,
  };
}

function DuplicateSkillLink({ skill }: { skill: ReturnType<typeof getSkillReference> }) {
  return (
    <Link
      to="/$owner/skills/$slug"
      params={{ owner: skill.ownerParam, slug: skill.slug }}
      className="justify-self-start font-semibold underline! underline-offset-2"
      aria-label={skill.label}
    >
      {skill.displayName}
    </Link>
  );
}

export function DuplicatesPage({
  duplicateCandidates,
  onSetDuplicate,
}: {
  duplicateCandidates: DuplicateCandidateEntry[] | undefined;
  onSetDuplicate: (skillId: DuplicateSkillId, canonicalSkillId: DuplicateSkillId) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="management-view">
      <h2 className="section-title text-[1.2rem] m-0">{t("Duplicate candidates")}</h2>
      <p className="section-subtitle m-0 mt-1">
        {t(
          "Skills with matching code fingerprints. For each candidate, choose which match to treat as the original.",
        )}
      </p>
      <div className="management-list">
        {!duplicateCandidates ? (
          <div className="management-empty">{t("Loading duplicate candidates…")}</div>
        ) : duplicateCandidates.length === 0 ? (
          <div className="management-empty">{t("No duplicate candidates.")}</div>
        ) : (
          duplicateCandidates.map((entry) => {
            const candidate = getSkillReference(entry);
            return (
              <div key={entry.skill._id} className="management-item management-dupe">
                <div className="management-dupe-head">
                  <div className="management-item-main [overflow-wrap:anywhere]">
                    <div className="management-dupe-label">{t("Candidate")}</div>
                    <DuplicateSkillLink skill={candidate} />
                    <div className="section-subtitle m-0">
                      <span>{candidate.address}</span> · v{entry.latestVersion?.version ?? "—"} ·{" "}
                      <span className="management-fingerprint">
                        {entry.fingerprint ? entry.fingerprint.slice(0, 8) : "—"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="management-dupe-matches">
                  <div className="management-dupe-label">
                    {entry.matches.length === 1 ? t("Possible original") : t("Possible originals")}
                  </div>
                  {entry.matches.map((match) => {
                    const original = getSkillReference(match);
                    return (
                      <div key={match.skill._id} className="management-dupe-match">
                        <div className="management-item-main [overflow-wrap:anywhere]">
                          <DuplicateSkillLink skill={original} />
                          <div className="section-subtitle m-0">{original.address}</div>
                        </div>
                        <div className="management-actions shrink-0">
                          <Button
                            type="button"
                            aria-label={t(
                              "Mark duplicate: {{value0}} as a duplicate of {{value1}}",
                              { value0: candidate.label, value1: original.label },
                            )}
                            onClick={() => onSetDuplicate(entry.skill._id, match.skill._id)}
                          >
                            {t("Mark duplicate")}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
