import enrichedMovies from "./enriched-movies.json";

// A few standouts from the 2025 season, used on the landing page.
const featuredTitles = [
  "The Grand Budapest Hotel",
  "The Matrix",
  "Wolfwalkers",
  "Escape from New York",
  "Before Sunrise",
];

export const featuredPosters = featuredTitles
  .map((title) => enrichedMovies.find((movie) => movie.title === title)?.posterPath)
  .filter(Boolean);
