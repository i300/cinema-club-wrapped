import { monthName, t, tMaybe } from "../../i18n";
import type { DiaryWatch, PosterLike } from "../../types";

/** Date + label helpers shared by the 2026 slides. All parse dates as UTC. */

/** Adapt a diary watch to the shape `MoviePoster` / `PosterGrid` expect. */
export const posterOf = (watch: DiaryWatch): PosterLike => ({
  posterPath: watch.tmdb?.posterPath ?? null,
  title: watch.title,
});

/** "alex" -> "Alex". The diary tags people in lowercase. */
export const displayName = (name: string): string =>
  name.charAt(0).toUpperCase() + name.slice(1);

const parse = (iso: string): Date => new Date(`${iso}T00:00:00Z`);

/** "22nd" */
const ordinal = (day: number): string =>
  t("format.dayOrdinal", { count: day, ordinal: true });

/** "March 22nd" */
export const longDate = (iso: string): string => {
  const d = parse(iso);
  return t("format.longDate", {
    month: monthName(d.getUTCMonth()),
    day: ordinal(d.getUTCDate()),
  });
};

/** "March 22nd, 2026" */
export const longDateWithYear = (iso: string): string =>
  t("format.longDateWithYear", {
    date: longDate(iso),
    year: parse(iso).getUTCFullYear(),
  });

/** "Mar 22" */
export const shortDate = (iso: string): string => {
  const d = parse(iso);
  return t("format.shortDate", {
    month: monthName(d.getUTCMonth(), "short"),
    day: d.getUTCDate(),
  });
};

/** "2h 5m" */
export const hoursMinutes = (hours: number, minutes: number): string =>
  t("format.hoursMinutes", { hours, minutes });

/** "1h 5m" from a total in minutes. */
export const hm = (totalMinutes: number): string =>
  hoursMinutes(Math.floor(totalMinutes / 60), totalMinutes % 60);

/** "42%" */
export const percent = (value: number): string =>
  t("format.percent", { value });

/** Join items with the locale's list separator: "a, b, c". */
export const commaList = (items: string[]): string =>
  items.join(t("format.listSeparator"));

/** Join items with a middle dot: "a · b · c". */
export const dotList = (items: string[]): string =>
  items.join(t("format.dotSeparator"));

const joinLast = (
  key: "format.andList" | "format.ampersandList",
  items: string[]
): string => {
  if (items.length <= 1) return items[0] ?? "";
  return t(key, {
    rest: commaList(items.slice(0, -1)),
    last: items[items.length - 1],
  });
};

/** Join names as "a, b & c". */
export const nameList = (names: string[]): string =>
  joinLast("format.ampersandList", names);

/** "with zoe & mo" / "solo watch" */
export const companions = (people: string[]): string =>
  people.length === 0
    ? t("format.soloWatch")
    : t("format.withPeople", { names: nameList(people) });

/** More companions than this get shortened to two names "& N others". */
const COMPANIONS_MAX = 3;

/**
 * Who else was at a movie `viewer` saw with Jerry: "with Michael, Nir & 6
 * others". Names in `known` (best known first) are the ones kept. Null when it
 * was just the two of them.
 */
export const otherCompanions = (
  watch: DiaryWatch,
  viewer: string,
  known: string[]
): string | null => {
  const others = watch.people.filter((name) => name !== viewer);
  if (others.length === 0) return null;
  const familiar = known.filter((name) => others.includes(name));
  const rest = others.filter((name) => !known.includes(name));
  const ordered = [...familiar, ...rest];
  if (ordered.length <= COMPANIONS_MAX) {
    return t("format.withPeople", {
      names: nameList([...familiar.sort(), ...rest].map(displayName)),
    });
  }
  return t("format.withOthers", {
    names: commaList(ordered.slice(0, 2).sort().map(displayName)),
    count: ordered.length - 2,
  });
};

/**
 * How to show a venue tag to `viewer`: a label from the `venues` section of
 * the translations, "your place" for the viewer's own "<name>'s" tag,
 * "<name>'s place" for anyone else's, otherwise the raw tag.
 *
 * Venue labels follow "at …" in slide titles ("Most of our movies were at
 * …"), so they include "the" where the sentence needs it.
 */
export const venueLabel = (tag: string, viewer: string): string => {
  const mapped = tMaybe(`venues.${tag}`);
  if (mapped) return mapped;
  const owner = tag.match(/^(.+)'s$/)?.[1];
  if (owner) {
    return owner === viewer
      ? t("format.yourPlace")
      : t("format.someonesPlace", { owner: displayName(owner) });
  }
  return tag;
};

/** Join two or more labels as "a and b" / "a, b and c". */
export const andList = (items: string[]): string =>
  joinLast("format.andList", items);

/** Full month name for a 0-indexed month, e.g. 2 -> "March". */
export { monthName };

/** Unique-by-title watches that have a poster, in order, capped at `limit`. */
export const uniquePosters = (
  watches: DiaryWatch[],
  limit = Infinity
): PosterLike[] => {
  const seen = new Set<string>();
  return watches
    .filter((w) => {
      if (!w.tmdb?.posterPath || seen.has(w.title)) return false;
      seen.add(w.title);
      return true;
    })
    .slice(0, limit)
    .map(posterOf);
};

/** An average rating to one decimal, e.g. 3.77 -> "3.8". */
export const ratingLabel = (rating: number): string => rating.toFixed(1);
