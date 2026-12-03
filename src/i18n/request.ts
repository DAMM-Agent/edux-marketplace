import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { getCookieLocale, normalizeLocale, resolveLocale } from "./config";

export const getRequestLocale = createIsomorphicFn()
  .server(() => {
    const headers = getRequestHeaders();
    return resolveLocale(headers.get("cookie"), headers.get("accept-language"));
  })
  .client(
    () =>
      getCookieLocale(document.cookie) ??
      normalizeLocale(document.documentElement.lang) ??
      resolveLocale(null, navigator.languages.join(",")),
  );
