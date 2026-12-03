import { describe, expect, it } from "vitest";
import { createLocaleCookie, getCookieLocale, resolveLocale } from "./config";
import { createLocaleInstance, translate } from "./translate";

describe("locale negotiation", () => {
  it("prefers an explicit cookie over the browser language", () => {
    expect(resolveLocale("eduxhub-locale=en", "zh-CN, en;q=0.8")).toBe("en");
    expect(resolveLocale("other=x; eduxhub-locale=zh-CN", "en-US")).toBe("zh-CN");
  });
  it("negotiates supported languages by quality with English fallback", () => {
    expect(resolveLocale(null, "fr, en;q=0.4, zh-TW;q=0.9")).toBe("zh-CN");
    expect(resolveLocale(null, "zh;q=0,en;q=0.9")).toBe("en");
    expect(resolveLocale(null, "fr-FR")).toBe("en");
    expect(resolveLocale(null, "zh-CN;q=bad,en;q=0.5")).toBe("en");
  });
  it("rejects invalid cookies and persists the preference site-wide", () => {
    expect(getCookieLocale("eduxhub-locale=%E0%A4%A")).toBeNull();
    expect(getCookieLocale("eduxhub-locale=invalid")).toBeNull();
    expect(createLocaleCookie("zh-CN", true)).toContain("Path=/; SameSite=Lax; Secure");
  });
  it("keeps concurrent request instances isolated and interpolates in both languages", () => {
    const chinese = createLocaleInstance("zh-CN");
    const english = createLocaleInstance("en");
    expect(chinese.t("Search")).toBe("搜索");
    expect(english.t("Search")).toBe("Search");
    void chinese.changeLanguage("en");
    expect(translate("zh-CN", "Search")).toBe("搜索");
    expect(translate("en", "Hi {{name}}", { name: "Ada" })).toBe("Hi Ada");
    expect(
      translate("zh-CN", 'No skills, plugins, templates, or creators found for "{{query}}"', {
        query: "<test>",
      }),
    ).toContain("<test>");
  });
});
