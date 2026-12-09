import type {
  DecadeBucket,
  DiaryDirector,
  DiaryEntry,
  DiaryPerson,
  DiaryWatch,
  MonthBucket,
  Rewatch,
  Stats2026,
  TmdbLookup,
  WatchGap,
} from "../types";

/**
 * Derive everything the 2026 deck renders from the diary.
 *
 * The diary CSV is the only input that matters; `tmdb` is an optional cache of
 * posters/runtimes/genres keyed by title. Every figure here is computed, and
 * every collection is allowed to come back empty for a sparser CSV — callers
 * and slides must not assume any of them is populated.
 */

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const DAY_MS = 24 * 60 * 60 * 1000;

/** Parse an ISO date string as UTC midnight, avoiding timezone drift. */
const parseDate = (iso: string): Date => new Date(`${iso}T00:00:00Z`);

export const calculateStats2026 = (
  diary: DiaryEntry[],
  tmdb: TmdbLookup = {}
): Stats2026 => {
  // Chronological, and joined with whatever TMDB metadata exists.
  const watches: DiaryWatch[] = [...diary]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => ({ ...entry, tmdb: tmdb[entry.title] ?? null }));

  const totalWatches = watches.length;
  const uniqueFilms = new Set(watches.map((w) => w.title)).size;
  const likedCount = watches.filter((w) => w.liked).length;
  const likedPercent =
    totalWatches > 0 ? Math.round((likedCount / totalWatches) * 100) : 0;

  // Runtime — only the watches TMDB actually knows a runtime for.
  const runtimeWatches = watches.filter((w) => (w.tmdb?.runtime ?? 0) > 0);
  const totalRuntime = runtimeWatches.reduce(
    (sum, w) => sum + (w.tmdb?.runtime ?? 0),
    0
  );

  // People.
  const personMap = new Map<string, DiaryPerson>();
  for (const watch of watches) {
    for (const name of watch.people) {
      const person = personMap.get(name) ?? {
        name,
        count: 0,
        likedCount: 0,
      };
      person.count += 1;
      if (watch.liked) person.likedCount += 1;
      personMap.set(name, person);
    }
  }
  const people = [...personMap.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );

  const soloWatches = watches.filter((w) => w.people.length === 0);
  const socialWatches = watches.filter((w) => w.people.length > 0);
  const toSplit = (list: DiaryWatch[]) => ({
    count: list.length,
    likedCount: list.filter((w) => w.liked).length,
  });

  const biggestWatch =
    socialWatches.length > 0
      ? socialWatches.reduce((max, w) =>
          w.people.length > max.people.length ? w : max
        )
      : null;

  // Months — a contiguous run of buckets from the first watch to the last.
  const months: MonthBucket[] = [];
  if (watches.length > 0) {
    const first = parseDate(watches[0].date);
    const last = parseDate(watches[watches.length - 1].date);
    const cursor = new Date(
      Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1)
    );
    while (cursor <= last) {
      const key = `${cursor.getUTCFullYear()}-${String(
        cursor.getUTCMonth() + 1
      ).padStart(2, "0")}`;
      months.push({
        key,
        month: cursor.getUTCMonth(),
        label: MONTH_LABELS[cursor.getUTCMonth()],
        count: 0,
      });
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
    for (const watch of watches) {
      const key = watch.date.slice(0, 7);
      const bucket = months.find((m) => m.key === key);
      if (bucket) bucket.count += 1;
    }
  }

  const peakMonth =
    months.length > 0
      ? months.reduce((max, m) => (m.count > max.count ? m : max))
      : null;

  // Longest stretch with no film.
  let longestGap: WatchGap | null = null;
  const uniqueDates = [...new Set(watches.map((w) => w.date))].sort();
  for (let i = 1; i < uniqueDates.length; i++) {
    const days = Math.round(
      (parseDate(uniqueDates[i]).getTime() -
        parseDate(uniqueDates[i - 1]).getTime()) /
        DAY_MS
    );
    if (!longestGap || days > longestGap.days) {
      longestGap = { days, from: uniqueDates[i - 1], to: uniqueDates[i] };
    }
  }

  // Days with more than one film.
  const byDate = new Map<string, DiaryWatch[]>();
  for (const watch of watches) {
    const list = byDate.get(watch.date) ?? [];
    list.push(watch);
    byDate.set(watch.date, list);
  }
  const doubleFeatures = [...byDate.values()].filter((list) => list.length > 1);

  // Ranked favorites, deduped by title.
  const favoritesByTitle = new Map<string, DiaryWatch>();
  for (const watch of watches) {
    if (watch.favoriteRank === null) continue;
    const existing = favoritesByTitle.get(watch.title);
    if (!existing || watch.favoriteRank < (existing.favoriteRank ?? Infinity)) {
      favoritesByTitle.set(watch.title, watch);
    }
  }
  const favorites = [...favoritesByTitle.values()].sort(
    (a, b) => (a.favoriteRank ?? 0) - (b.favoriteRank ?? 0)
  );

  // Release decades — counted once per diary entry, so they sum to totalWatches.
  const decades: DecadeBucket[] = [];
  const validYears = watches
    .map((w) => w.releaseYear)
    .filter((y) => Number.isFinite(y) && y > 0);
  if (validYears.length > 0) {
    const minDecade = Math.floor(Math.min(...validYears) / 10) * 10;
    const maxDecade = Math.floor(Math.max(...validYears) / 10) * 10;
    for (let d = minDecade; d <= maxDecade; d += 10) {
      decades.push({ decade: d, label: `${d}s`, count: 0 });
    }
    for (const year of validYears) {
      const d = Math.floor(year / 10) * 10;
      const bucket = decades.find((b) => b.decade === d);
      if (bucket) bucket.count += 1;
    }
  }

  const oldestWatch =
    validYears.length > 0
      ? watches
          .filter((w) => Number.isFinite(w.releaseYear) && w.releaseYear > 0)
          .reduce((oldest, w) =>
            w.releaseYear < oldest.releaseYear ? w : oldest
          )
      : null;

  const diaryYear =
    watches.length > 0 ? parseDate(watches[0].date).getUTCFullYear() : null;
  const releasedThisYear =
    diaryYear === null
      ? 0
      : watches.filter((w) => w.releaseYear === diaryYear).length;

  // Directors — grouped by the full credit string ("Joel Coen, Ethan Coen" is one).
  const directorMap = new Map<string, DiaryDirector>();
  for (const watch of watches) {
    const name = watch.director?.trim();
    if (!name) continue;
    const director = directorMap.get(name) ?? {
      name,
      count: 0,
      likedCount: 0,
      watches: [],
    };
    director.count += 1;
    if (watch.liked) director.likedCount += 1;
    director.watches.push(watch);
    directorMap.set(name, director);
  }
  const topDirectors = [...directorMap.values()]
    .filter((d) => d.count > 1)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  // Rewatches.
  const titleMap = new Map<string, DiaryWatch[]>();
  for (const watch of watches) {
    const list = titleMap.get(watch.title) ?? [];
    list.push(watch);
    titleMap.set(watch.title, list);
  }
  const rewatches: Rewatch[] = [...titleMap.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([title, list]) => ({ title, count: list.length, watches: list }))
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));

  return {
    totalWatches,
    uniqueFilms,
    likedCount,
    likedPercent,
    totalHours: Math.floor(totalRuntime / 60),
    totalMinutes: totalRuntime % 60,
    runtimeKnownFor: runtimeWatches.length,
    people,
    uniquePeopleCount: people.length,
    solo: toSplit(soloWatches),
    social: toSplit(socialWatches),
    biggestWatch,
    months,
    peakMonth,
    longestGap,
    doubleFeatures,
    firstWatch: watches[0] ?? null,
    lastWatch: watches[watches.length - 1] ?? null,
    favorites,
    decades,
    oldestWatch,
    releasedThisYear,
    topDirectors,
    rewatches,
    watches,
  };
};
