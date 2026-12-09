import type { DiaryWatch, PosterLike } from "../../types";

/** Date + label helpers shared by the 2026 slides. All parse dates as UTC. */

/** Adapt a diary watch to the shape `MoviePoster` / `PosterGrid` expect. */
export const posterOf = (watch: DiaryWatch): PosterLike => ({
  posterPath: watch.tmdb?.posterPath ?? null,
  title: watch.title,
});

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const parse = (iso: string): Date => new Date(`${iso}T00:00:00Z`);

const ordinal = (day: number): string => {
  if (day % 10 === 1 && day !== 11) return `${day}st`;
  if (day % 10 === 2 && day !== 12) return `${day}nd`;
  if (day % 10 === 3 && day !== 13) return `${day}rd`;
  return `${day}th`;
};

/** "March 22nd" */
export const longDate = (iso: string): string => {
  const d = parse(iso);
  return `${MONTHS_LONG[d.getUTCMonth()]} ${ordinal(d.getUTCDate())}`;
};

/** "March 22nd, 2026" */
export const longDateWithYear = (iso: string): string => {
  const d = parse(iso);
  return `${longDate(iso)}, ${d.getUTCFullYear()}`;
};

/** "Mar 22" */
export const shortDate = (iso: string): string => {
  const d = parse(iso);
  return `${MONTHS_LONG[d.getUTCMonth()].slice(0, 3)} ${d.getUTCDate()}`;
};

/** Join names as "a, b & c". */
export const nameList = (names: string[]): string => {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
};

/** "with zoe & mo" / "solo watch" */
export const companions = (people: string[]): string =>
  people.length === 0 ? "solo watch" : `with ${nameList(people)}`;
