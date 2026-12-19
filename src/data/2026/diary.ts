import type { DiaryEntry } from "../../types";
import csv from "./letterboxd_2026_diary.csv?raw";

/**
 * The 2026 diary — the single source of truth for the personal year in review.
 * Edit the CSV to change the deck; nothing here or in the slides is hardcoded.
 *
 * Columns are read by header name, so their order doesn't matter (the
 * letterboxd-diary-csv export puts Location before Favorite Rank):
 *   required: Date Watched, Movie, Release Year, Director, Liked,
 *             People Watched With
 *   optional: Favorite Rank, Location, Rating (0.5-5 stars)
 */

const REQUIRED_COLUMNS = [
  "Date Watched",
  "Movie",
  "Release Year",
  "Director",
  "Liked",
  "People Watched With",
] as const;

const OPTIONAL_COLUMNS = ["Favorite Rank", "Location", "Rating"] as const;

type Column =
  | (typeof REQUIRED_COLUMNS)[number]
  | (typeof OPTIONAL_COLUMNS)[number];

/** Split one CSV line on commas, respecting double-quoted fields. */
const splitRow = (line: string): string[] => {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      // A doubled quote inside a quoted field is a literal quote.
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

  return fields.map((field) => field.trim());
};

/** Placeholder written into the Location column until real venues are filled in. */
const LOCATION_PLACEHOLDER = "TBD";

/** Letterboxd stars, 0.5-5 in half steps; blank or unparseable means unrated. */
const parseRating = (raw: string): number | null => {
  const stars = Number(raw);
  return raw && Number.isFinite(stars) && stars > 0 ? stars : null;
};

/** A blank or placeholder location is unknown, not a venue called "TBD". */
const parseLocation = (raw: string): string | null =>
  raw && raw !== LOCATION_PLACEHOLDER ? raw : null;

const parseDiary = (raw: string): DiaryEntry[] => {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  // Map each column name to its position from the header row.
  const header = splitRow(lines[0]);
  const missing = REQUIRED_COLUMNS.filter((name) => !header.includes(name));
  if (missing.length > 0) {
    throw new Error(
      `letterboxd_2026_diary.csv is missing column(s): ${missing.join(", ")}`
    );
  }

  return lines.slice(1).map((line) => {
    const fields = splitRow(line);
    /** The cell under `name`, or "" when the column or cell is absent. */
    const get = (name: Column): string => {
      const position = header.indexOf(name);
      return position >= 0 ? (fields[position] ?? "") : "";
    };

    const date = get("Date Watched");
    const title = get("Movie");
    const releaseYear = get("Release Year");
    const director = get("Director");
    const liked = get("Liked");
    const people = get("People Watched With");
    const favoriteRank = get("Favorite Rank");
    const location = get("Location");
    const rating = get("Rating");

    return {
      date,
      title,
      releaseYear: Number(releaseYear),
      director,
      liked: liked.toLowerCase() === "yes",
      people: people
        ? people
            .split(",")
            .map((name) => name.trim().toLowerCase())
            .filter(Boolean)
        : [],
      favoriteRank: favoriteRank ? Number(favoriteRank) : null,
      location: parseLocation(location),
      rating: parseRating(rating),
    };
  });
};

/** Chronological, as logged. */
export const diary: DiaryEntry[] = parseDiary(csv);

/** The year the diary covers, taken from the data. */
export const diaryYear: number = diary.length
  ? new Date(diary[0].date).getUTCFullYear()
  : new Date().getUTCFullYear();
