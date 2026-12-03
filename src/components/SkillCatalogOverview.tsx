import { defaultUrlTransform } from "react-markdown";
import { useTranslation } from "../i18n";
import { resolveSkillReadmeHref } from "../lib/skillReadmeLinks";
import { MarkdownPreview } from "./MarkdownPreview";

type Props = {
  changelog?: string;
  version?: string;
  slug: string;
  ownerHandle: string | null;
  resolveHref?: (href: string) => string;
};

export function SkillCatalogOverview({
  changelog,
  version,
  slug,
  ownerHandle,
  resolveHref,
}: Props) {
  const { t } = useTranslation();

  if (!version || !changelog?.trim()) return null;
  return (
    <section className="skill-catalog-section">
      <h2>
        {t("Latest: v")}
        {version}
      </h2>
      <MarkdownPreview
        className="skill-catalog-markdown"
        highlight={false}
        urlTransform={(url, key) =>
          key === "href"
            ? resolveHref
              ? resolveHref(url)
              : resolveSkillReadmeHref(url, slug, ownerHandle, version)
            : defaultUrlTransform(url)
        }
      >
        {changelog}
      </MarkdownPreview>
    </section>
  );
}
