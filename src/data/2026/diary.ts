import type { DiaryEntry } from "../../types";
import csv from "./letterboxd_2026_diary.csv?raw";

/**
 * The 2026 diary — the single source of truth for the personal year in review.
 * Edit the CSV to change the deck; nothing here or in the slides is hardcoded.
 *
 * Columns: Date Watched, Movie, Release Year, Director, Liked,
 *          People Watched With, Favorite Rank, Location
 */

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

/** A blank or placeholder location is unknown, not a venue called "TBD". */
const parseLocation = (raw: string | undefined): string | null =>
  raw && raw !== LOCATION_PLACEHOLDER ? raw : null;

const parseDiary = (raw: string): DiaryEntry[] => {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  // Drop the header row.
  return lines.slice(1).map((line) => {
    const [
      date,
      title,
      releaseYear,
      director,
      liked,
      people,
      favoriteRank,
      location,
    ] = splitRow(line);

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
    };
  });
};

/** Chronological, as logged. */
export const diary: DiaryEntry[] = parseDiary(csv);

/** The year the diary covers, taken from the data. */
export const diaryYear: number = diary.length
  ? new Date(diary[0].date).getUTCFullYear()
  : new Date().getUTCFullYear();
