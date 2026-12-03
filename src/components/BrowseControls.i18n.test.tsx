/* @vitest-environment jsdom */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider, useTranslation } from "../i18n";
import { BrowseChipTabs } from "./BrowseControls";

function LanguageToggle() {
  const { setLocale } = useTranslation();
  return <button onClick={() => setLocale("en")}>English</button>;
}

describe("localized browse controls", () => {
  it("switches interface labels while preserving the selected API value", () => {
    const onChange = vi.fn();
    render(
      <I18nProvider initialLocale="zh-CN">
        <LanguageToggle />
        <BrowseChipTabs
          ariaLabel="Content type"
          options={[
            { value: "plugin", label: "Plugins" },
            { value: "skill", label: "Skills" },
          ]}
          value="skill"
          onChange={onChange}
        />
      </I18nProvider>,
    );
    fireEvent.click(screen.getByRole("radio", { name: "插件" }));
    expect(onChange).toHaveBeenCalledWith("plugin");
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByRole("radio", { name: "Skills" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Plugins" })).toBeTruthy();
  });
});
