import type { i18n } from "i18next";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { I18nextProvider } from "react-i18next";
import { createLocaleCookie, DEFAULT_LOCALE, getCookieLocale, type Locale } from "./config";
import { createLocaleInstance, translate, type Translate } from "./translate";

export type { Locale } from "./config";
export type { Translate } from "./translate";
export { translate } from "./translate";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translate;
  instance: i18n;
};
const LocaleContext = createContext<LocaleContextValue | null>(null);
const LOCALE_EVENT = "eduxhub:locale-change";

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, updateLocale] = useState(initialLocale);
  const [instance] = useState(() => createLocaleInstance(initialLocale));
  const applyLocale = useCallback(
    (nextLocale: Locale) => {
      void instance.changeLanguage(nextLocale);
      document.documentElement.lang = nextLocale;
      updateLocale(nextLocale);
    },
    [instance],
  );
  const setLocale = useCallback(
    (nextLocale: Locale) => {
      document.cookie = createLocaleCookie(nextLocale, window.location.protocol === "https:");
      applyLocale(nextLocale);
      window.dispatchEvent(new Event(LOCALE_EVENT));
    },
    [applyLocale],
  );
  useEffect(() => {
    const sync = () => {
      const saved = getCookieLocale(document.cookie);
      if (saved) applyLocale(saved);
    };
    window.addEventListener(LOCALE_EVENT, sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener(LOCALE_EVENT, sync);
      window.removeEventListener("focus", sync);
    };
  }, [applyLocale]);
  const t = useCallback<Translate>(
    (key, values) => instance.t(key, { ...values, lng: locale }),
    [instance, locale],
  );
  const value = useMemo(
    () => ({ locale, setLocale, t, instance }),
    [locale, setLocale, t, instance],
  );
  return (
    <LocaleContext.Provider value={value}>
      <I18nextProvider i18n={instance}>{children}</I18nextProvider>
    </LocaleContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LocaleContext);
  return (
    context ?? {
      locale: DEFAULT_LOCALE,
      setLocale: () => {},
      t: (key: string, values?: Record<string, unknown>) => translate(DEFAULT_LOCALE, key, values),
    }
  );
}
