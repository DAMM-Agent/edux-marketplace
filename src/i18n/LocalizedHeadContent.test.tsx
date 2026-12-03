import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider, useTranslation } from ".";
import type { Locale } from "./config";
import { LocalizedHeadContent } from "./LocalizedHeadContent";
import { translate } from "./translate";

afterEach(() => {
  cleanup();
  document.cookie = "eduxhub-locale=; Max-Age=0; Path=/";
});
function Shell() {
  return (
    <I18nProvider initialLocale="en">
      <LocalizedHeadContent />
      <Outlet />
      <Switch />
    </I18nProvider>
  );
}
function Switch() {
  const { setLocale } = useTranslation();
  return <button onClick={() => setLocale("zh-CN")}>中文</button>;
}
it("updates route metadata with loaded data while preserving forms and avoiding loader calls", async () => {
  const loader = vi.fn(() => ({ name: "Draft" }));
  const root = createRootRoute({ component: Shell });
  const child = createRoute({
    getParentRoute: () => root,
    path: "/",
    loader,
    head: ({ match }) => ({
      meta: [
        { title: translate((match.context as { locale?: Locale }).locale ?? "en", "Search") },
        {
          name: "description",
          content: translate(
            (match.context as { locale?: Locale }).locale ?? "en",
            "Search skills, plugins, templates, and creators",
          ),
        },
      ],
    }),
    component: () => <input aria-label="draft" defaultValue="draft" />,
  });
  const router = createRouter({
    routeTree: root.addChildren([child]),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  render(<RouterProvider router={router} />);
  await waitFor(() => expect(document.title).toBe("Search"));
  const input = screen.getByLabelText("draft");
  fireEvent.change(input, { target: { value: "unsaved changes" } });
  await act(async () => {
    fireEvent.click(screen.getByText("中文"));
  });
  await waitFor(() => expect(document.title).toBe("搜索"));
  expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
    "搜索技能、插件、模板和创作者",
  );
  expect(loader).toHaveBeenCalledTimes(1);
  expect(screen.getByLabelText("draft")).toBe(input);
  expect((input as HTMLInputElement).value).toBe("unsaved changes");
});
