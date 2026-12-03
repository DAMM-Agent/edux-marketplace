import type { Translate } from "./translate";

// Keep validation messages in their original form for existing validation and
// success-state checks; translate only when presenting them to the user.
export function translateAccountMessage(message: string, t: Translate): string {
  const list = (value: string) =>
    value
      .split(/(,\s*(?:and )?| and )/gu)
      .map((part) => t(part))
      .join("");
  let match = /^Complete (.+) to publish\.$/u.exec(message);
  if (match) return t("Complete {{fields}} to publish.", { fields: list(match[1]!) });
  match = /^Fix package metadata: (.+)\.$/u.exec(message);
  if (match) return t("Fix package metadata: {{fields}}.", { fields: list(match[1]!) });
  match = /^Fix: (.+)$/u.exec(message);
  if (match) return t("Fix: {{issue}}", { issue: translateAccountMessage(match[1]!, t) });
  match = /^Confirm the ownership move from @(.+) to @(.+) to publish\.$/u.exec(message);
  if (match)
    return t("Confirm the ownership move from @{{from}} to @{{to}} to publish.", {
      from: match[1],
      to: match[2],
    });
  match = /^Each file must be 10MB or smaller: (.+)$/u.exec(message);
  if (match) return t("Each file must be 10MB or smaller: {{files}}", { files: match[1] });
  match = /^Summary must be (\d+) characters or less\.$/u.exec(message);
  if (match) return t("Summary must be {{limit}} characters or less.", { limit: match[1] });
  match = /^(Publishing|Published) (\d+) of (\d+)$/u.exec(message);
  if (match)
    return t(
      match[1] === "Publishing"
        ? "Publishing {{current}} of {{total}}"
        : "Published {{current}} of {{total}}",
      { current: match[2], total: match[3] },
    );
  match = /^Ignored (\d+) local metadata files? \((.*)\)$/u.exec(message);
  if (match)
    return t("Ignored {{count}} local metadata files ({{files}})", {
      count: Number(match[1]),
      files: match[2],
    });
  return t(message);
}
