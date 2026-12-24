import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import {
  createClient,
  searchMovie,
  getMovieDetails,
  extractDirectors,
  extractGenres,
} from "./tmdb.ts";

/**
 * Build `src/data/2026/tmdb.json` — a poster/runtime/genre cache for the
 * personal 2026 deck, keyed by the movie title exactly as it appears in the
 * diary CSV. The CSV is the source of truth; this is only an enrichment cache.
 *
 * Films and performers named in the poll (`ballots.ts`) are looked up too; the
 * performers' photos go to `tmdb-people.json`.
 *
 * Prints a resolution report so bad matches, misses and missing runtimes are
 * visible rather than silent. Re-run after editing the CSV.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../src/data/2026");
const CSV_PATH = path.join(DATA_DIR, "letterboxd_2026_diary.csv");
const OUT_PATH = path.join(DATA_DIR, "tmdb.json");
const PEOPLE_PATH = path.join(DATA_DIR, "tmdb-people.json");

/** Split one CSV line on commas, respecting double-quoted fields. */
const splitRow = (line: string): string[] => {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      fields.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields.map((f) => f.trim());
};

interface Film {
  title: string;
  /** Unknown for a film only named in the poll. */
  year?: number;
}

const readUniqueFilms = async (): Promise<Film[]> => {
  const raw = await fs.readFile(CSV_PATH, "utf-8");
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(1);

  const byTitle = new Map<string, Film>();
  for (const line of lines) {
    const [, title, year] = splitRow(line);
    if (!byTitle.has(title)) byTitle.set(title, { title, year: Number(year) });
  }
  return [...byTitle.values()];
};

const main = async () => {
  const tmdb = createClient();
  const { tmdbOverrides } = await import("../src/data/2026/tmdbOverrides.ts");
  const { ballots } = await import("../src/data/2026/ballots.ts");
  const films = await readUniqueFilms();
  const known = new Set(films.map((film) => film.title));
  for (const ballot of ballots) {
    for (const title of [
      ballot.bestPicture,
      ballot.bestOlderFilm,
      ballot.recommendation,
    ]) {
      if (!title || known.has(title)) continue;
      known.add(title);
      films.push({ title });
    }
  }

  console.log(`Resolving ${films.length} unique 2026 films against TMDB...\n`);

  const lookup: Record<string, unknown> = {};
  const flags: string[] = [];

  for (const film of films) {
    const override = tmdbOverrides[film.title];
    const label = `${film.title} (${film.year ?? "from the poll"})`;
    try {
      let searchHit: { id: number } | null = null;

      if (override?.tmdbId) {
        searchHit = { id: override.tmdbId };
      } else {
        searchHit = await searchMovie(
          tmdb,
          film.title,
          override?.year ?? film.year
        );
      }

      if (!searchHit) {
        console.log(`  ✗  ${label} — no match`);
        flags.push(`MISS: ${film.title}`);
        continue;
      }

      const details = await getMovieDetails(tmdb, searchHit.id);
      const resolvedYear = details.release_date
        ? new Date(details.release_date).getFullYear()
        : 0;

      lookup[film.title] = {
        title: details.title,
        year: resolvedYear,
        genres: extractGenres(details),
        director: extractDirectors(details),
        runtime: details.runtime ?? 0,
        rating: details.vote_average ?? 0,
        posterPath: details.poster_path,
        backdropPath: details.backdrop_path,
        overview: details.overview ?? "",
      };

      const titleDrifted =
        details.title.toLowerCase() !== film.title.toLowerCase() &&
        !override?.tmdbId;
      const yearDrifted =
        film.year !== undefined &&
        resolvedYear !== 0 &&
        Math.abs(resolvedYear - film.year) > 1;
      const noRuntime = !details.runtime;

      const marks: string[] = [];
      if (titleDrifted) marks.push(`title→"${details.title}"`);
      if (yearDrifted) marks.push(`year→${resolvedYear}`);
      if (noRuntime) marks.push("no runtime");
      if (override) marks.push("override");

      console.log(
        `  ${marks.some((m) => m !== "override") ? "⚠" : "✓"}  ${label}` +
          (marks.length ? `  [${marks.join(", ")}]` : "")
      );
      if (titleDrifted) flags.push(`TITLE DRIFT: "${film.title}" → "${details.title}"`);
      if (yearDrifted) flags.push(`YEAR DRIFT: "${film.title}" ${film.year} → ${resolvedYear}`);
      if (noRuntime) flags.push(`NO RUNTIME: ${film.title}`);
    } catch (error) {
      console.log(`  ✗  ${film.title} — error: ${(error as Error).message}`);
      flags.push(`ERROR: ${film.title}`);
    }
  }

  await fs.writeFile(OUT_PATH, JSON.stringify(lookup, null, 2) + "\n", "utf-8");

  const photos: Record<string, string | null> = {};
  for (const { bestPerformance } of ballots) {
    const actor = bestPerformance?.actor;
    if (!actor || actor in photos) continue;
    const { results } = await tmdb.search.people({ query: actor });
    photos[actor] = results[0]?.profile_path ?? null;
    if (!photos[actor]) flags.push(`NO PHOTO: ${actor}`);
  }
  await fs.writeFile(PEOPLE_PATH, JSON.stringify(photos, null, 2) + "\n", "utf-8");

  console.log(
    `\n✅  Wrote ${Object.keys(lookup).length}/${films.length} films to ${path.relative(process.cwd(), OUT_PATH)}`
  );

  if (flags.length > 0) {
    console.log(`\n⚠  ${flags.length} thing(s) to check:`);
    for (const flag of flags) console.log(`   - ${flag}`);
    console.log(
      `\n   Add fixes to src/data/2026/tmdbOverrides.ts and re-run.`
    );
  } else {
    console.log("\n   Every title resolved cleanly with a runtime.");
  }
};

main();
