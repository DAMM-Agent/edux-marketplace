# Interface languages

EduxHub supports English (`en`) and Simplified Chinese (`zh-CN`). The brand,
package names, commands, API values, URLs, publisher-authored descriptions,
README files and raw scanner output keep their original spelling/content.

## Locale selection and rendering

The explicit `eduxhub-locale` cookie wins over `Accept-Language`. Without a
saved preference, supported browser languages are considered in quality order;
Chinese language variants select Simplified Chinese and other unsupported
languages fall back to English. The cookie applies to the whole site for up to
400 days. There is no account/database preference or language URL prefix.

The root route resolves the locale before rendering. The document `lang`,
translation provider and route metadata use the same initial language during SSR
and hydration. Each provider owns its i18next instance; never change a shared
server-global language. The fixed instances used by metadata are immutable.
HTML responses are private/no-store and vary on Cookie and Accept-Language.

The header language menu updates the provider and cookie without navigating or
remounting page content. Search parameters and draft inputs must survive. Route
heads are recomputed from loaded match data by `LocalizedHeadContent`, which
uses TanStack’s existing tag collection and Asset renderer. Do not invalidate
route data to change language: even root-only invalidation reruns child loaders. Focus restores a preference changed
in another tab. Cookie restrictions may prevent persistence, but the active page
still changes language.

## Translation authoring

`src/i18n/config.ts` contains negotiation and cookie rules. `index.tsx` provides
`useTranslation()` with `t`, `locale` and `setLocale`. `translate.ts` handles
explicit-locale calls outside React. `resources.ts` combines the domain dictionaries
in `locales/`: common, public, account and management. English source phrases are
keys (`keySeparator: false`, `nsSeparator: false`); the source key is also the
English fallback. `en.json` holds English overrides only, so it can be empty.

Use `t('Delete {{name}}?', { name })` for whole sentences. Translate labels at
render time, not while constructing module-global configuration. Keep stable
identifiers separate from visible labels. Never translate enum values, comparison
operands, CSS classes, route names, data attributes or accessibility boolean values.
React escapes interpolation; do not render translations as raw HTML. Preserve
links, code and other structured children explicitly.

Known interface errors can be translated when displayed, after error
classification. Unknown server messages and scanner details stay available as
original evidence. Date, number and relative-time helpers take an explicit locale;
SSR uses a deterministic timezone when a device timezone is not yet available.

## Verification

Exercise both languages, saved preferences, browser-language defaults, refresh,
route transitions, language changes with draft forms, keyboard navigation and
mobile/desktop layouts. Check light/dark themes and route metadata. Keep English
behavior tests and add Chinese cases for critical public and signed-in flows.
Run the repository static, unit and type/build gates before handoff. A source
translation change must preserve behavior and English wording as well as its
Chinese translation.
