import { diary } from "./diary";
import tmdbData from "./tmdb.json";
import type { TmdbLookup } from "../../types";

// Every poster in the 2026 diary, deduped. Derived, so it tracks the CSV;
// entries with no cached poster are dropped. The landing card samples from
// this pool. Empty until `npm run fetch-tmdb-2026` has been run.
const tmdb = tmdbData as TmdbLookup;

export const posterPool: string[] = [
  ...new Set(
    diary
      .map((entry) => tmdb[entry.title]?.posterPath)
      .filter((posterPath): posterPath is string => Boolean(posterPath))
  ),
];
