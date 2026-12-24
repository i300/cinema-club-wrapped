import { TMDB } from "tmdb-ts";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Create a TMDB client from `VITE_TMDB_API_KEY` in the repo `.env`. Exits if missing. */
export const createClient = (): TMDB => {
  dotenv.config({ path: path.resolve(__dirname, "../.env") });
  const apiKey = process.env.VITE_TMDB_API_KEY;
  if (!apiKey) {
    console.error("Error: VITE_TMDB_API_KEY not found in .env");
    process.exit(1);
  }
  return new TMDB(apiKey);
};

/** Search for a movie by title, optionally scoped to a release year. */
export const searchMovie = async (
  tmdb: TMDB,
  title: string,
  year?: number
) => {
  const results = await tmdb.search.movies(
    year ? { query: title, year } : { query: title }
  );
  return results.results?.[0] ?? null;
};

/** Fetch full movie details including credits. */
export const getMovieDetails = async (tmdb: TMDB, id: number) => {
  return tmdb.movies.details(id, ["credits"]);
};

type MovieDetails = Awaited<ReturnType<typeof getMovieDetails>>;

/** Comma-joined director credit(s) from a details payload. */
export const extractDirectors = (details: MovieDetails): string => {
  const directors =
    details.credits?.crew
      ?.filter((person) => person.job === "Director")
      .map((person) => person.name) ?? [];
  return directors.length > 0 ? directors.join(", ") : "Unknown";
};

/** Genre names, or `["Unknown"]`. */
export const extractGenres = (details: MovieDetails): string[] =>
  details.genres && details.genres.length > 0
    ? details.genres.map((g) => g.name)
    : ["Unknown"];
