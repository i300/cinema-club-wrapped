/**
 * Safety net for the 2026 TMDB fetch: titles the year-qualified search resolves
 * wrongly or not at all. `tmdbId` forces an exact movie; `year` overrides the
 * search year. Keyed by the movie title exactly as it appears in the CSV.
 *
 * Expected to stay nearly empty — add an entry only when the fetch report flags
 * a bad match.
 */
export const tmdbOverrides: Record<
  string,
  { year?: number; tmdbId?: number }
> = {
  // The CSV logs the full title; TMDB indexes it as "The French Dispatch".
  "The French Dispatch of the Liberty, Kansas Evening Sun": { tmdbId: 542178 },
};
