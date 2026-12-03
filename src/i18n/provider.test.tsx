import { act, fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { I18nProvider, useTranslation } from ".";

function Sample() {
  const { t, setLocale } = useTranslation();
  return (
    <>
      <input aria-label="draft" defaultValue="unsaved" />
      <p>{t("Search")}</p>
      <button onClick={() => setLocale("zh-CN")}>中文</button>
      <button onClick={() => setLocale("en")}>English</button>
    </>
  );
}
afterEach(() => {
  cleanup();
  document.cookie = "eduxhub-locale=; Max-Age=0; Path=/";
  document.documentElement.lang = "en";
});
it("switches language without remounting forms and restores the saved preference", async () => {
  const view = render(
    <I18nProvider initialLocale="en">
      <Sample />
    </I18nProvider>,
  );
  fireEvent.change(screen.getByLabelText("draft"), { target: { value: "my draft" } });
  fireEvent.click(screen.getByText("中文"));
  expect(screen.getByText("搜索")).toBeTruthy();
  expect((screen.getByLabelText("draft") as HTMLInputElement).value).toBe("my draft");
  expect(document.documentElement.lang).toBe("zh-CN");
  expect(document.cookie).toContain("eduxhub-locale=zh-CN");
  view.unmount();
  render(
    <I18nProvider initialLocale="zh-CN">
      <Sample />
    </I18nProvider>,
  );
  expect(screen.getByText("搜索")).toBeTruthy();
  document.cookie = "eduxhub-locale=en; Path=/";
  await act(async () => {
    window.dispatchEvent(new Event("focus"));
  });
  expect(screen.getByText("Search")).toBeTruthy();
});
