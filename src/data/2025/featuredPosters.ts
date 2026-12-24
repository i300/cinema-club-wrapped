import type { EnrichedMovie } from "../../types";
import enrichedMoviesData from "./enriched-movies.json";

const enrichedMovies = enrichedMoviesData as EnrichedMovie[];

// Every poster from the 2025 season. The landing card samples from this pool.
export const posterPool: string[] = [
  ...new Set(
    enrichedMovies
      .map((movie) => movie.posterPath)
      .filter((posterPath): posterPath is string => Boolean(posterPath))
  ),
];
