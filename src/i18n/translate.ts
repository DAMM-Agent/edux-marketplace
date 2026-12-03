import { createInstance } from "i18next";
import type { Locale } from "./config";
import { resources } from "./resources";

type TranslationValues = Record<string, unknown>;
export type Translate = (key: string, values?: TranslationValues) => string;

export function createLocaleInstance(locale: Locale) {
  const instance = createInstance();
  void instance.init({
    lng: locale,
    fallbackLng: "en",
    supportedLngs: ["en", "zh-CN"],
    resources,
    keySeparator: false,
    nsSeparator: false,
    initAsync: false,
    interpolation: { escapeValue: false },
    returnNull: false,
    returnEmptyString: false,
  });
  return instance;
}

// These fixed instances are never mutated: server requests cannot change each other's language.
const fixedInstances = { en: createLocaleInstance("en"), "zh-CN": createLocaleInstance("zh-CN") };

export function translate(locale: Locale, key: string, values?: TranslationValues): string {
  return fixedInstances[locale].t(key, values ?? {});
}
