import {
  Asset,
  useMatches,
  useRouter,
  useTags,
  type RouterManagedTag,
  type AnyRoute,
} from "@tanstack/react-router";
import { useTranslation } from ".";

/** Reuse loaded route data for language changes; invalidating the router would rerun loaders. */
export function LocalizedHeadContent() {
  const router = useRouter();
  const matches = useMatches();
  const tags = useTags();
  const { locale } = useTranslation();
  const localizedMatches = matches.map((match) => ({
    ...match,
    context: { ...match.context, locale },
  }));
  const metaByName = new Map<string, React.MetaHTMLAttributes<HTMLMetaElement>>();
  let title: string | undefined;
  for (const match of localizedMatches) {
    const route: AnyRoute | undefined = router.routesById[match.routeId];
    try {
      const head = route?.options.head?.({
        ssr: router.options.ssr,
        matches: localizedMatches,
        match,
        params: match.params,
        loaderData: match.loaderData,
      });
      // Current route heads are synchronous. Preserve Router's resolved tags for any future async head.
      if (!head || head instanceof Promise) continue;
      for (const meta of head.meta ?? []) {
        if (!meta || typeof meta !== "object") continue;
        if (typeof meta.title === "string") title = meta.title;
        const key = meta.name ?? meta.property;
        if (typeof key === "string") metaByName.set(key, meta);
      }
    } catch {
      // Router already handled head failures; keep its resolved tags rather than fail the document.
    }
    if (match.status !== "success") break;
  }
  const localizedTags = tags.map((tag): RouterManagedTag => {
    if (tag.tag === "title" && title !== undefined) return { ...tag, children: title };
    if (tag.tag === "meta") {
      const key = tag.attrs?.name ?? tag.attrs?.property;
      const translated = typeof key === "string" ? metaByName.get(key) : undefined;
      if (translated) return { ...tag, attrs: { ...tag.attrs, ...translated } };
    }
    return tag;
  });
  return (
    <>
      {localizedTags.map((tag) => (
        <Asset {...tag} key={`tsr-meta-${JSON.stringify(tag)}`} nonce={router.options.ssr?.nonce} />
      ))}
    </>
  );
}
