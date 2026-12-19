import en from "./locales/en.json";

/**
 * Tiny i18n layer for the 2026 deck.
 *
 * Copy lives in `locales/<code>.json`; English (`en.json`) is the source of
 * truth and the fallback for any key another locale leaves out. To add a
 * language, drop e.g. `es.json` next to it with the same keys — it is picked
 * up automatically. The viewer's locale comes from `?lang=xx`, then the
 * browser's languages, then English.
 *
 * The JSON follows i18next conventions so it can move to i18next later:
 * - `{{name}}` interpolates a value.
 * - Plurals: `key_one` / `key_other` (plus `_zero`, `_two`, `_few`, `_many`
 *   where a language needs them), chosen by `count`.
 * - Ordinals: `key_ordinal_one` / `_two` / `_few` / `_other`, chosen by
 *   `count` with `ordinal: true`.
 * - `<tag>…</tag>` marks rich text, rendered by the `Trans` component.
 */

type Messages = { [key: string]: string | Messages };

export const DEFAULT_LOCALE = "en";

const catalogs: Record<string, Messages> = Object.fromEntries(
  Object.entries(
    import.meta.glob<{ default: Messages }>("./locales/*.json", { eager: true })
  ).map(([path, mod]) => [path.match(/([\w-]+)\.json$/)![1], mod.default])
);

const pickLocale = (): string => {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  const requested = [
    new URLSearchParams(window.location.search).get("lang"),
    ...(navigator.languages ?? [navigator.language]),
  ];
  for (const tag of requested) {
    if (!tag) continue;
    if (catalogs[tag]) return tag;
    const base = tag.split("-")[0];
    if (catalogs[base]) return base;
  }
  return DEFAULT_LOCALE;
};

/** The active locale code, e.g. "en". Fixed for the page's lifetime. */
export const locale = pickLocale();

if (typeof document !== "undefined") document.documentElement.lang = locale;

// ---- Key typing: every leaf path in en.json, with plural suffixes folded. ----

type PluralCategory = "zero" | "one" | "two" | "few" | "many" | "other";

type Leaves<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : Leaves<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

type BaseKey<K extends string> = K extends `${infer B}_ordinal_${PluralCategory}`
  ? B
  : K extends `${infer B}_${PluralCategory}`
    ? B
    : K;

/** Any translation key, e.g. "pace.titlePeak" or "pace.rewatches" (plural). */
export type TKey = BaseKey<Leaves<typeof en>>;

export type TVars = {
  [name: string]: string | number | boolean | undefined;
  /** Picks the plural (or ordinal) form and is available as `{{count}}`. */
  count?: number;
  /** Use ordinal forms ("1st", "2nd") instead of cardinal plurals. */
  ordinal?: boolean;
};

// ---- Lookup ----

const lookup = (messages: Messages, key: string): string | undefined => {
  let node: string | Messages | undefined = messages;
  for (const part of key.split(".")) {
    if (typeof node !== "object") return undefined;
    node = node[part];
  }
  return typeof node === "string" ? node : undefined;
};

const pluralRules = new Map<string, Intl.PluralRules>();
const pluralCategory = (code: string, count: number, ordinal: boolean) => {
  const id = `${code}:${ordinal}`;
  if (!pluralRules.has(id)) {
    pluralRules.set(
      id,
      new Intl.PluralRules(code, { type: ordinal ? "ordinal" : "cardinal" })
    );
  }
  return pluralRules.get(id)!.select(count);
};

const resolveIn = (
  code: string,
  key: string,
  vars: TVars
): string | undefined => {
  const messages = catalogs[code];
  if (!messages) return undefined;
  if (vars.count !== undefined) {
    const infix = vars.ordinal ? "_ordinal_" : "_";
    const category = pluralCategory(code, vars.count, !!vars.ordinal);
    return (
      lookup(messages, `${key}${infix}${category}`) ??
      lookup(messages, `${key}${infix}other`) ??
      lookup(messages, key)
    );
  }
  return lookup(messages, key);
};

/** The raw template for `key`, before interpolation. Falls back to English. */
export const template = (key: string, vars: TVars = {}): string | undefined =>
  resolveIn(locale, key, vars) ?? resolveIn(DEFAULT_LOCALE, key, vars);

/** Replace `{{name}}` placeholders with `vars`. */
export const interpolate = (text: string, vars: TVars = {}): string =>
  text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) =>
    vars[name] !== undefined ? String(vars[name]) : match
  );

/** Translate `key`. A missing key renders as the key itself, so it's easy to spot. */
export const t = (key: TKey, vars: TVars = {}): string => {
  const text = template(key, vars);
  if (text === undefined) {
    if (import.meta.env.DEV) console.warn(`[i18n] missing key: ${key}`);
    return key;
  }
  return interpolate(text, vars);
};

const monthFormats = new Map<string, Intl.DateTimeFormat>();

/** Localized month name for a 0-indexed month: 2 -> "March" / "Mar". */
export const monthName = (
  month: number,
  width: "long" | "short" = "long"
): string => {
  if (!monthFormats.has(width)) {
    monthFormats.set(
      width,
      new Intl.DateTimeFormat(locale, { month: width, timeZone: "UTC" })
    );
  }
  return monthFormats.get(width)!.format(Date.UTC(2000, month, 1));
};

/** Translate a key built at runtime (e.g. from data); undefined if absent. */
export const tMaybe = (key: string, vars: TVars = {}): string | undefined => {
  const text = template(key, vars);
  return text === undefined ? undefined : interpolate(text, vars);
};
