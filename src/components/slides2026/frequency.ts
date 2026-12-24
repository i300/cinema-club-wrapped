import { t } from "../../i18n";
import type { Stats2026 } from "../../types";

/** Fewer watches than this and a single double feature could win it. */
export const FREQUENCY_MIN_WATCHES = 3;

const DAY_MS = 24 * 60 * 60 * 1000;

/** One person's typical spacing between movies with Jerry. */
export interface PersonFrequency {
  name: string;
  count: number;
  /** Median days between consecutive watches together (0 for same-day). */
  medianGapDays: number;
}

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
};

const daysBetween = (from: string, to: string): number =>
  Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS
  );

/**
 * Everyone with enough watches, most frequent (shortest median gap) first.
 * The median keeps one long break from swamping an otherwise steady rhythm.
 */
export const frequencyRanking = (stats: Stats2026): PersonFrequency[] =>
  stats.people
    .filter((p) => p.count >= FREQUENCY_MIN_WATCHES)
    .map((p) => {
      // stats.watches is chronological, so these dates are already in order.
      const dates = stats.watches
        .filter((w) => w.people.includes(p.name))
        .map((w) => w.date);
      const gaps = dates.slice(1).map((d, i) => daysBetween(dates[i], d));
      return { name: p.name, count: p.count, medianGapDays: median(gaps) };
    })
    .sort(
      (a, b) =>
        a.medianGapDays - b.medianGapDays ||
        b.count - a.count ||
        a.name.localeCompare(b.name)
    );

/** "every 5 days" / "every day" / "every 12½ days" */
export const everyLabel = (days: number): string => {
  if (days <= 1) return t("format.everyDay");
  const whole = Math.floor(days);
  const half = days - whole >= 0.5 ? t("format.half") : "";
  return t("format.everyNDays", { days: `${whole}${half}` });
};
