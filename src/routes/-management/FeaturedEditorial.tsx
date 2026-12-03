import { useMutation, useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { api } from "../../../convex/_generated/api";
import {
  FEATURED_EDITORIAL_SLOTS,
  type EditorialSelection,
} from "../../../convex/lib/featuredSelections";
import { Alert, AlertDescription } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import { useTranslation } from "../../i18n";
import { getUserFacingConvexError } from "../../lib/convexError";
import { insightTime } from "./insightTime";

export function FeaturedEditorial({
  artifactKind,
  reportRevision,
}: {
  artifactKind: "plugin" | "skill";
  reportRevision?: number;
}) {
  const { t, locale } = useTranslation();
  const date = (value: number | null) => t(insightTime(value));
  const state = useQuery(api.featuredSelections.get, { artifactKind });
  const save = useMutation(api.featuredSelections.saveEditorial);
  const [draft, setDraft] = useState<{ revision: number; items: EditorialSelection[] } | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const saveErrorRef = useRef<HTMLDivElement>(null);
  const saveControlsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!error) return;
    // Reveal the retry controls as well as restoring focus after a rejected save.
    saveControlsRef.current?.scrollIntoView?.({ block: "nearest" });
    saveErrorRef.current?.focus({ preventScroll: true });
  }, [error]);
  if (!state) return <p role="status">{t("Loading saved Featured selections…")}</p>;
  const published = state.published;
  const editing = artifactKind === "plugin" && draft !== null;
  const stale = editing && draft.revision !== state.revision;
  function update(index: number, field: "name" | "displayName" | "reason", value: string) {
    setDraft(
      (current) =>
        current && {
          ...current,
          items: current.items.map((item, i) =>
            i === index
              ? { ...item, [field]: value, ...(field === "name" ? { id: `plugin:${value}` } : {}) }
              : item,
          ),
        },
    );
  }
  function move(index: number, direction: -1 | 1) {
    setDraft((current) => {
      if (!current) return null;
      const items = [...current.items];
      [items[index], items[index + direction]] = [items[index + direction], items[index]];
      return { ...current, items };
    });
  }
  async function saveDraft() {
    if (!draft) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await save({ expectedRevision: draft.revision, items: draft.items });
      setDraft(null);
      setMessage(
        "Editorial choices saved. Refresh the recommendation report to use this revision. Public Featured has not changed.",
      );
    } catch (failure) {
      setError(getUserFacingConvexError(failure, "Try saving again."));
    } finally {
      setSaving(false);
    }
  }
  return (
    <section className="featured-editorial" aria-label={t("Saved Featured selections")}>
      <div className="search-insights-header">
        <div>
          <h2>{t("Saved Featured selections")}</h2>
          <p>
            {published
              ? t("{{value0}} published {{value1}} · {{value2}}", {
                  value0: published.items.length,
                  value1: artifactKind === "plugin" ? t("plugins") : t("skills"),
                  value2: date(published.at),
                })
              : t("No approved selection has been published through this workflow yet.")}
          </p>
        </div>
        {artifactKind === "plugin" && !editing ? (
          <Button
            variant="outline"
            onClick={() => {
              setDraft({
                revision: state.revision,
                items: state.editorial.map((item) => ({ ...item })),
              });
              setError(null);
              setMessage(null);
            }}
          >
            {t("Edit editorial choices")}
          </Button>
        ) : null}
      </div>
      {artifactKind === "plugin" &&
      reportRevision !== undefined &&
      reportRevision !== state.revision ? (
        <p role="alert">
          {t("The report uses editorial revision")} {reportRevision}
          {t("; saved choices are revision")} {state.revision}
          {t(". Refresh before approving publication.")}
        </p>
      ) : null}
      {artifactKind === "plugin" ? (
        <p>
          {t(
            "Eight editorial slots stay reserved, followed by eight distinct download-ranked plugins. Saving choices does not publish them.",
          )}
        </p>
      ) : (
        <p>
          {t(
            "Sixteen eligible native ClawHub skills, ranked by recorded installs. No editorial slots.",
          )}
        </p>
      )}
      {published ? (
        <details>
          <summary>{t("Published order and evidence")}</summary>
          <p>
            {date(published.periodStart)} {t("inclusive to")} {date(published.periodEnd)}{" "}
            {t("exclusive. Published by staff")} {published.byUserId}.
          </p>
          <ol>
            {published.items.map((item) => (
              <li key={item.id}>
                <strong>{item.id}</strong> · {item.version} ·{" "}
                {item.selectionBasis === "editorial"
                  ? t("Editorial")
                  : item.downloads30d !== undefined
                    ? t("Metered ClawHub downloads")
                    : t("Recorded installs")}
                {item.downloads30d !== undefined
                  ? t(" · {{value0}} downloads / 30 days · {{value1}} / final 7 days", {
                      value0: item.downloads30d.toLocaleString(locale),
                      value1: item.downloads7d?.toLocaleString(locale) ?? t("Unknown"),
                    })
                  : item.installs30d === undefined
                    ? null
                    : t(" · {{value0}} installs / 30 days · {{value1}} / final 7 days", {
                        value0: item.installs30d.toLocaleString(locale),
                        value1: item.installs7d?.toLocaleString(locale) ?? t("Unknown"),
                      })}
                <p>{item.reason}</p>
              </li>
            ))}
          </ol>
        </details>
      ) : null}
      {editing ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void saveDraft();
          }}
        >
          <p>
            {t("Editing revision")} {draft.revision}
            {t(". Order determines editorial positions.")}
          </p>
          {stale ? (
            <p role="alert">
              {t(
                "The saved editorial choices changed while you were editing. Cancel and reload before saving.",
              )}
            </p>
          ) : null}
          <ol className="featured-editorial-list">
            {draft.items.map((item, index) => (
              <li key={index}>
                <fieldset disabled={saving} className="featured-editorial-row">
                  <legend>
                    {t("Editorial slot")} {index + 1}
                  </legend>
                  <label>
                    {t("Plugin name")}
                    <input
                      required
                      maxLength={200}
                      value={item.name}
                      onChange={(event) =>
                        update(index, "name", event.target.value.trim().toLowerCase())
                      }
                      placeholder="@publisher/plugin"
                    />
                  </label>
                  <label>
                    {t("Display name")}
                    <input
                      required
                      maxLength={120}
                      value={item.displayName}
                      onChange={(event) => update(index, "displayName", event.target.value)}
                    />
                  </label>
                  <label className="featured-editorial-reason">
                    {t("Editorial reason")}
                    <textarea
                      required
                      maxLength={500}
                      value={item.reason}
                      onChange={(event) => update(index, "reason", event.target.value)}
                    />
                  </label>
                  <div className="featured-editorial-actions">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      aria-label={t("Move slot {{value0}} up", { value0: index + 1 })}
                    >
                      {t("Move up")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={index === draft.items.length - 1}
                      onClick={() => move(index, 1)}
                      aria-label={t("Move slot {{value0}} down", { value0: index + 1 })}
                    >
                      {t("Move down")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setDraft(
                          (current) =>
                            current && {
                              ...current,
                              items: current.items.filter((_, i) => i !== index),
                            },
                        )
                      }
                    >
                      {t("Clear slot")} {index + 1}
                    </Button>
                  </div>
                </fieldset>
              </li>
            ))}
          </ol>
          <div ref={saveControlsRef} className="featured-editorial-actions">
            {error ? (
              <Alert ref={saveErrorRef} tabIndex={-1} variant="destructive">
                <AlertDescription>
                  <strong>{t("Could not save editorial choices.")}</strong> {t(error)}
                </AlertDescription>
              </Alert>
            ) : null}
            {draft.items.length < FEATURED_EDITORIAL_SLOTS ? (
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() =>
                  setDraft(
                    (current) =>
                      current && {
                        ...current,
                        items: [
                          ...current.items,
                          { id: "plugin:", name: "", displayName: "", reason: "" },
                        ],
                      },
                  )
                }
              >
                {t("Add editorial choice")}
              </Button>
            ) : null}
            <Button type="submit" disabled={saving || stale}>
              {saving ? t("Saving…") : t("Save editorial choices")}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => {
                setDraft(null);
                setError(null);
              }}
            >
              {t("Cancel")}
            </Button>
          </div>
        </form>
      ) : artifactKind === "plugin" ? (
        <details>
          <summary>
            {t("Current editorial reservations · revision")} {state.revision}
          </summary>
          <ol>
            {Array.from({ length: FEATURED_EDITORIAL_SLOTS }, (_, index) => {
              const reservation = state.reservations[index];
              const pending = !reservation?.currentArtifact?.eligibleForFeatured;
              return (
                <li key={index}>
                  <strong>{reservation?.displayName ?? t("Unassigned editorial slot")}</strong>
                  {reservation ? t(" · {{value0}}", { value0: reservation.name }) : ""} ·{" "}
                  {pending ? t("Pending") : t("Ready for review")}
                  <p>
                    {reservation?.reason ?? t("This slot stays reserved for an editorial choice.")}
                  </p>
                  {pending ? (
                    <p>
                      {reservation?.pendingReasons.join(", ") || t("No plugin selected")}
                      {t(". Not shown as a public card.")}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </details>
      ) : null}
      {message ? <p role="status">{t(message)}</p> : null}
    </section>
  );
}
