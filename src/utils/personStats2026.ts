import type {
  DiaryWatch,
  MonthBucket,
  PersonStats2026,
  Stats2026,
  VenueCount,
} from "../types";
import { averageReleaseYear, decadeBuckets, isNewRelease } from "./stats2026";

/**
 * Derive one viewer's per-person slides from the year-wide stats.
 *
 * Everything comes from `stats.watches` (already sorted and TMDB-joined) so the
 * personal numbers always agree with the year-wide ones. Like
 * `calculateStats2026`, every collection may come back empty.
 */
export const calculatePersonStats2026 = (
  stats: Stats2026,
  person: string
): PersonStats2026 => {
  const watches = stats.watches.filter((w) => w.people.includes(person));
  const count = watches.length;

  // Competition ranking: everyone with a strictly higher count is ahead of us.
  const rank = stats.people.filter((p) => p.count > count).length + 1;
  const tiedWith = stats.people
    .filter((p) => p.count === count && p.name !== person)
    .map((p) => p.name);

  const runtimeWatches = watches.filter((w) => (w.tmdb?.runtime ?? 0) > 0);
  const runtime = runtimeWatches.reduce(
    (sum, w) => sum + (w.tmdb?.runtime ?? 0),
    0
  );

  // Venues.
  const venueCounts = new Map<string, number>();
  for (const w of watches) {
    if (w.location === null) continue;
    venueCounts.set(w.location, (venueCounts.get(w.location) ?? 0) + 1);
  }
  const maxVenue = Math.max(0, ...venueCounts.values());
  const topVenues: VenueCount[] = [...venueCounts.entries()]
    .filter(([, n]) => maxVenue > 0 && n === maxVenue)
    .map(([location, n]) => ({ location, count: n }))
    .sort((a, b) => a.location.localeCompare(b.location));

  // Months — same buckets as the year-wide chart, with this person's counts.
  const months: MonthBucket[] = stats.months.map((m) => ({
    ...m,
    count: watches.filter((w) => w.date.startsWith(m.key)).length,
  }));
  const maxMonth = Math.max(0, ...months.map((m) => m.count));
  const peakMonths =
    maxMonth > 0 ? months.filter((m) => m.count === maxMonth) : [];

  // Shared favorites, deduped by title (a rewatch may be ranked on both rows).
  const favoritesByTitle = new Map<string, DiaryWatch>();
  for (const w of watches) {
    if (w.favoriteRank === null) continue;
    const existing = favoritesByTitle.get(w.title);
    if (!existing || w.favoriteRank < (existing.favoriteRank ?? Infinity)) {
      favoritesByTitle.set(w.title, w);
    }
  }
  const sharedFavorites = [...favoritesByTitle.values()].sort(
    (a, b) => (a.favoriteRank ?? 0) - (b.favoriteRank ?? 0)
  );

  // Release years. Strict comparisons keep the earliest watch on a tie.
  const isNew = (w: DiaryWatch) =>
    stats.diaryYear !== null && isNewRelease(w, stats.diaryYear);
  const meanRating = (list: DiaryWatch[]): number | null => {
    const ratings = list.flatMap((w) => (w.rating === null ? [] : [w.rating]));
    return ratings.length > 0
      ? ratings.reduce((a, b) => a + b, 0) / ratings.length
      : null;
  };
  const oldestWatch = watches.reduce<DiaryWatch | null>(
    (oldest, w) =>
      oldest === null || w.releaseYear < oldest.releaseYear ? w : oldest,
    null
  );
  const newestWatch = watches.reduce<DiaryWatch | null>(
    (newest, w) =>
      newest === null || w.releaseYear > newest.releaseYear ? w : newest,
    null
  );

  return {
    name: person,
    watches,
    count,
    sharePercent:
      stats.totalWatches > 0
        ? Math.round((count / stats.totalWatches) * 100)
        : 0,
    rank,
    tiedWith,
    hours: Math.floor(runtime / 60),
    minutes: runtime % 60,
    runtimeKnownFor: runtimeWatches.length,
    justUsCount: watches.filter(
      (w) => w.people.length === 1 && w.people[0] === person
    ).length,
    topVenues,
    months,
    peakMonths,
    sharedFavorites,
    newReleaseCount: watches.filter(isNew).length,
    averageReleaseYear: averageReleaseYear(watches),
    decades: decadeBuckets(watches, stats.diaryYear ?? undefined),
    oldestWatch,
    newestWatch,
    newAverageRating: meanRating(watches.filter(isNew)),
    olderAverageRating: meanRating(watches.filter((w) => !isNew(w))),
    firstWatch: watches[0] ?? null,
    lastWatch: watches[watches.length - 1] ?? null,
  };
};
