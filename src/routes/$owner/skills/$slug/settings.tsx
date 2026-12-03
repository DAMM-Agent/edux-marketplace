import { createFileRoute, notFound } from "@tanstack/react-router";
import { SkillDetailPage } from "../../../../components/SkillDetailPage";
import { translate } from "../../../../i18n";
import { isOwnerRouteHandleOrIdSegment } from "../../../../lib/ownerRoute";
import {
  buildSkillRouteMeta,
  createSkillRouteLoader,
  type SkillRouteHeadArgs,
} from "../../../../lib/skillRoute";

const loadSkillSettingsRouteData = createSkillRouteLoader("/$owner/skills/$slug/settings");

function skillSettingsRouteHead({ params, loaderData, locale = "en" }: SkillRouteHeadArgs) {
  const meta = buildSkillRouteMeta({ params, loaderData, locale });
  return {
    meta: [
      { title: `${translate(locale, "Settings")} · ${meta.title}` },
      {
        name: "description",
        content: translate(locale, "Owner settings for {{name}}.", {
          name: loaderData?.displayName ?? params.slug,
        }),
      },
    ],
  };
}

function SkillSettingsRoutePage({
  owner,
  slug,
  initialData,
}: {
  owner: string;
  slug: string;
  initialData: Awaited<ReturnType<typeof loadSkillSettingsRouteData>>["initialData"];
}) {
  return (
    <SkillDetailPage slug={slug} canonicalOwner={owner} initialData={initialData} mode="settings" />
  );
}

export const Route = createFileRoute("/$owner/skills/$slug/settings")({
  beforeLoad: ({ params }) => {
    if (!isOwnerRouteHandleOrIdSegment(params.owner)) throw notFound();
  },
  loader: async ({ params }) => loadSkillSettingsRouteData(params),
  head: ({ params, loaderData, match }) =>
    skillSettingsRouteHead({ params, loaderData, locale: match?.context?.locale ?? "en" }),
  component: SkillSettingsRoute,
});

function SkillSettingsRoute() {
  const { owner, slug } = Route.useParams();
  const { initialData } = Route.useLoaderData();

  return <SkillSettingsRoutePage owner={owner} slug={slug} initialData={initialData} />;
}
