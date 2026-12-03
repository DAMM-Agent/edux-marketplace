import account from "./locales/account.zh-CN.json";
import common from "./locales/common.zh-CN.json";
import english from "./locales/en.json";
import management from "./locales/management.zh-CN.json";
import publicUi from "./locales/public.zh-CN.json";

const chineseTranslations: Record<string, string> = {
  ...publicUi,
  ...account,
  ...management,
  ...common,
};
export const resources = {
  en: { translation: english },
  "zh-CN": { translation: chineseTranslations },
};
