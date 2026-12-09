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
 * Prints a resolution report so bad matches, misses and missing runtimes are
 * visible rather than silent. Re-run after editing the CSV.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../src/data/2026");
const CSV_PATH = path.join(DATA_DIR, "letterboxd_2026_diary.csv");
const OUT_PATH = path.join(DATA_DIR, "tmdb.json");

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
  year: number;
  director: string;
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
    const [, title, year, director] = splitRow(line);
    if (!byTitle.has(title)) {
      byTitle.set(title, { title, year: Number(year), director });
    }
  }
  return [...byTitle.values()];
};

const main = async () => {
  const tmdb = createClient();
  const { tmdbOverrides } = await import("../src/data/2026/tmdbOverrides.ts");
  const films = await readUniqueFilms();

  console.log(`Resolving ${films.length} unique 2026 films against TMDB...\n`);

  const lookup: Record<string, unknown> = {};
  const flags: string[] = [];

  for (const film of films) {
    const override = tmdbOverrides[film.title];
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
        console.log(`  ✗  ${film.title} (${film.year}) — no match`);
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
        resolvedYear !== 0 && Math.abs(resolvedYear - film.year) > 1;
      const noRuntime = !details.runtime;

      const marks: string[] = [];
      if (titleDrifted) marks.push(`title→"${details.title}"`);
      if (yearDrifted) marks.push(`year→${resolvedYear}`);
      if (noRuntime) marks.push("no runtime");
      if (override) marks.push("override");

      console.log(
        `  ${marks.some((m) => m !== "override") ? "⚠" : "✓"}  ${film.title} (${film.year})` +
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
