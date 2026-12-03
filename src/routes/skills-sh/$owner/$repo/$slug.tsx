import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { api } from "../../../../../convex/_generated/api";
import { SkillsShCatalogDetailPage } from "../../../../components/SkillsShCatalogDetail";
import { convexHttp } from "../../../../convex/client";
import { translate } from "../../../../i18n";
import { SITE_NAME } from "../../../../lib/site";

export const Route = createFileRoute("/skills-sh/$owner/$repo/$slug")({
  loader: async ({ params }) => {
    const result = await convexHttp.query(api.skillsShMirrorPublic.getByRoute, {
      owner: params.owner,
      repo: params.repo,
      slug: params.slug,
    });
    if (!result) throw notFound();
    if (result.kind === "redirect") throw redirect({ href: result.canonicalRoute });
    return result.entry;
  },
  head: ({ loaderData, match }) => ({
    meta: [
      {
        title: `${loaderData?.displayName ?? translate(match?.context?.locale ?? "en", "Skill")} - ${SITE_NAME}`,
      },
      {
        name: "description",
        content: loaderData
          ? translate(
              match?.context?.locale ?? "en",
              "{{name}}, a stored upstream skills.sh listing",
              {
                name: loaderData.displayName,
              },
            )
          : translate(match?.context?.locale ?? "en", "A stored upstream skills.sh listing"),
      },
    ],
  }),
  component: SkillsShCatalogEntryPage,
});

function SkillsShCatalogEntryPage() {
  return <SkillsShCatalogDetailPage entry={Route.useLoaderData()} />;
}
