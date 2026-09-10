import type { EnrichedMovie } from "../../types";
import enrichedMoviesData from "./enriched-movies.json";

const enrichedMovies = enrichedMoviesData as EnrichedMovie[];

// A few standouts from the 2025 season, used on the landing page.
const featuredTitles = [
  "The Grand Budapest Hotel",
  "The Matrix",
  "Wolfwalkers",
  "Escape from New York",
  "Before Sunrise",
];

export const featuredPosters: string[] = featuredTitles
  .map((title) => enrichedMovies.find((movie) => movie.title === title)?.posterPath)
  .filter((posterPath): posterPath is string => Boolean(posterPath));
