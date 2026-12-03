import { BadgeCheck } from "lucide-react";
import { useTranslation } from "../i18n";
import { Badge } from "./ui/badge";

export function OfficialTag({ className }: { className?: string }) {
  const { t } = useTranslation();

  return (
    <Badge
      variant="official"
      className={
        className
          ? `official-tag rounded-[var(--oc-radius-control)] ${className}`
          : "official-tag rounded-[var(--oc-radius-control)]"
      }
      aria-label={t("Official")}
    >
      <BadgeCheck size={15} aria-hidden="true" className="official-badge-icon" />
      {t("Official")}
    </Badge>
  );
}

type OfficialBadgeProps = {
  className?: string;
  iconOnly?: boolean;
  size?: number;
};

export function OfficialBadge({ className, iconOnly = false, size = 12 }: OfficialBadgeProps) {
  const { t } = useTranslation();

  if (iconOnly) {
    const iconClassName = className
      ? `official-badge-icon-only ${className}`
      : "official-badge-icon-only";
    return <BadgeCheck size={size} className={iconClassName} aria-label={t("Official")} />;
  }

  return (
    <span
      className={className ? `official-badge ${className}` : "official-badge"}
      aria-label={t("Official")}
      title={t("Official")}
    >
      <BadgeCheck size={size} aria-hidden="true" />
    </span>
  );
}
