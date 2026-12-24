// Shared data types for Cinema Club Wrapped.

/** A raw entry in `data/<year>/movieList.js` (hand-maintained). */
export interface MovieListEntry {
  title: string;
  year: number;
  watchedDate: string;
  eventName: string;
  attendees: string[];
  host: string;
}

/** A cast member as stored in the enriched movie data. */
export interface CastMember {
  id: number;
  name: string;
  character: string;
}

/**
 * A movie after TMDB enrichment (`data/<year>/enriched-movies.json`), merged
 * with the original club metadata by the `fetch-tmdb` script.
 */
export interface EnrichedMovie {
  title: string;
  year: number;
  genres: string[];
  director: string;
  runtime: number;
  rating: number;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string;
  cast: CastMember[];
  host: string;
  watchedDate: string;
  eventName: string;
  attendees: string[];
  attendeeCount: number;
  /**
   * Legacy single-genre field. Not present in the current data, but the stats
   * code still falls back to it, so keep it modelled as optional.
   */
  genre?: string;
}

/** Maps a chat/Letterboxd username to the display name used in the UI. */
export type UserToName = Record<string, string>;

/** A single rating row in `data/<year>/ratings.js`. */
export interface RatingReview {
  user: string;
  rating: number;
  liked: boolean;
}

/** A hand-picked standout review for a movie. */
export interface StandoutReview {
  user: string;
  text: string;
}

/** A movie's ratings block in `data/<year>/ratings.js`. */
export interface MovieRatings {
  movie_name: string;
  standout_review?: StandoutReview;
  reviews: RatingReview[];
}

/** A review that passed filtering, with its computed score. */
export interface ValidReview {
  movieName: string;
  user: string;
  displayName: string;
  rating: number;
  liked: boolean;
  score: number;
}

/** Per-review summary attached to an enriched movie by the stats code. */
export interface MovieReviewSummary {
  displayName: string;
  rating: number;
  score: number;
  liked: boolean;
}

/** Aggregated ratings metrics for one movie. */
export interface MovieMetrics {
  averageScore: number;
  likeCount: number;
  totalReviews: number;
  reviews: MovieReviewSummary[];
}

/** One person's highest-scoring movie. */
export interface PersonalFavorite {
  movieName: string;
  score: number;
  liked: boolean;
}

/** An enriched movie with ratings metrics folded in by `calculateStats`. */
export interface StatMovie extends EnrichedMovie {
  averageScore: number;
  likeCount: number;
  totalReviews: number;
  reviews: MovieReviewSummary[];
  standoutReview?: StandoutReview;
}

export interface TopGenre {
  genre: string;
  count: number;
  percentage: number;
}

export interface TopAttendee {
  name: string;
  count: number;
}

export interface TopHost {
  name: string;
  count: number;
}

/** The full stats object returned by `calculateStats`. */
export interface Stats {
  totalMovies: number;
  totalHours: number;
  totalMinutes: number;
  topGenre: TopGenre | null;
  oldestMovie: StatMovie;
  newestMovie: StatMovie;
  highestRated: StatMovie;
  longestMovie: StatMovie;
  shortestMovie: StatMovie;
  decadeCounts: Record<string, number>;
  monthCounts: Record<string, number>;
  ratingDistribution: Record<string, number>;
  averageRating: string;
  genreCounts: Record<string, number>;
  mostAttendedEvent: StatMovie;
  topAttendee: TopAttendee | null;
  attendeeCounts: Record<string, number>;
  topHosts: TopHost[];
  hostCounts: Record<string, number>;
  movies: StatMovie[];
  mostLikedMovie: StatMovie | null;
  leastLikedMovie: StatMovie | null;
  personalFavorites: Record<string, PersonalFavorite>;
}

/** Shape `PopularMovieCard` expects: a stat movie plus a display `movieName`. */
export type PopularMovie = StatMovie & { movieName: string };

/** Accepted `movie` input for `MoviePoster` / `PosterGrid`. */
export interface PosterLike {
  posterPath?: string | null;
  title?: string;
}

/* ===================================================================== *
 * 2026 — a personal Letterboxd year in review.                          *
 *                                                                       *
 * The 2026 diary has a different shape from the 2025 club data (binary  *
 * "liked" instead of numeric ratings, freeform companions instead of    *
 * attendees, no host/event). It gets its own types, stats module, and   *
 * slides; the 2025 path above is untouched.                             *
 *                                                                       *
 * The CSV (`data/2026/letterboxd_2026_diary.csv`) is the single source  *
 * of truth. Everything below is derived from it at runtime.             *
 * ===================================================================== */

/** One row of the 2026 diary CSV, parsed. */
export interface DiaryEntry {
  /** ISO date the film was watched, e.g. "2026-03-22". */
  date: string;
  /** Film title exactly as logged — this is what the UI displays. */
  title: string;
  releaseYear: number;
  /**
   * Director credit verbatim from the CSV, e.g. "Joel Coen, Ethan Coen".
   * A directing duo is treated as one credit, never split on the comma.
   */
  director: string;
  liked: boolean;
  /** Lowercase first names Jerry watched with; empty for a solo watch. */
  people: string[];
  /** Position in Jerry's ranked favorites, or null if unranked. */
  favoriteRank: number | null;
  /** Where the film was watched, e.g. "Metrograph"; null until logged (CSV "TBD"). */
  location: string | null;
  /** Jerry's Letterboxd stars, 0.5-5; null when unrated. */
  rating: number | null;
}

/** TMDB metadata for one film, cached in `data/2026/tmdb.json`, keyed by CSV title. */
export interface TmdbFields {
  title: string;
  year: number;
  genres: string[];
  director: string;
  runtime: number;
  rating: number;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string;
}

/** The TMDB cache: CSV title (verbatim) -> metadata. May be missing entries. */
export type TmdbLookup = Record<string, TmdbFields>;

/** A diary entry joined with its TMDB metadata (null when not yet fetched). */
export interface DiaryWatch extends DiaryEntry {
  tmdb: TmdbFields | null;
}

/** A person Jerry watched films with, with their tallies. */
export interface DiaryPerson {
  name: string;
  count: number;
  likedCount: number;
  /** Summed TMDB runtime per viewing; only covers `runtimeKnownFor` watches. */
  minutes: number;
  runtimeKnownFor: number;
}

/** A director Jerry watched, aggregated by the full credit string. */
export interface DiaryDirector {
  name: string;
  count: number;
  likedCount: number;
  watches: DiaryWatch[];
}

/** Films watched more than once in the year. */
export interface Rewatch {
  title: string;
  count: number;
  watches: DiaryWatch[];
}

/** A calendar month with its watch tally. `key` is "YYYY-MM". */
export interface MonthBucket {
  key: string;
  /** 0-indexed month number. */
  month: number;
  label: string;
  count: number;
}

/** A release decade with its watch tally (counted per diary entry). */
export interface DecadeBucket {
  decade: number;
  label: string;
  count: number;
}

/** The longest stretch of the year with no film. */
export interface WatchGap {
  days: number;
  from: string;
  to: string;
}

/** A liked/watched split (used for solo vs. social). */
export interface LikedSplit {
  count: number;
  likedCount: number;
}

/**
 * Everything the 2026 deck renders, derived from the diary by
 * `calculateStats2026`. Every field is computed — nothing here is hardcoded,
 * and every collection may be empty for a sparser future CSV.
 */
export interface Stats2026 {
  /** Diary rows (rewatches counted). */
  totalWatches: number;
  /** Distinct titles. */
  uniqueFilms: number;
  likedCount: number;
  /** 0-100, rounded. */
  likedPercent: number;
  /** Summed TMDB runtimes; only covers `runtimeKnownFor` of the watches. */
  totalHours: number;
  totalMinutes: number;
  runtimeKnownFor: number;
  /** Mean stars over rated watches; null when nothing is rated. */
  averageRating: number | null;
  /** Summed stars over every rated watch. */
  totalStars: number;
  ratedCount: number;
  people: DiaryPerson[];
  uniquePeopleCount: number;
  solo: LikedSplit;
  social: LikedSplit;
  /** The single largest group watch, or null for an empty diary. */
  biggestWatch: DiaryWatch | null;
  months: MonthBucket[];
  /** The busiest month, or null for an empty diary. */
  peakMonth: MonthBucket | null;
  longestGap: WatchGap | null;
  /** Dates with more than one film. */
  doubleFeatures: DiaryWatch[][];
  firstWatch: DiaryWatch | null;
  lastWatch: DiaryWatch | null;
  /** Ranked favorites, deduped by title, ordered by rank. */
  favorites: DiaryWatch[];
  decades: DecadeBucket[];
  oldestWatch: DiaryWatch | null;
  /** Films whose release year is the diary's year. */
  releasedThisYear: number;
  /** The diary's calendar year; null for an empty diary. */
  diaryYear: number | null;
  /** Watches released this year or last (see `isNewRelease`). */
  newReleaseCount: number;
  /** Mean release year over every watch; null when there are none. */
  averageReleaseYear: number | null;
  /** Directors with more than one watch, most-watched first. */
  topDirectors: DiaryDirector[];
  rewatches: Rewatch[];
  /** Every diary row, chronological, joined with TMDB. */
  watches: DiaryWatch[];
}

/** A venue with how many of a person's watches with Jerry happened there. */
export interface VenueCount {
  location: string;
  count: number;
}

/**
 * One viewer's slice of the year — everything the per-person slides render,
 * derived from `Stats2026.watches` by `calculatePersonStats2026`.
 */
export interface PersonStats2026 {
  /** The person's tag as it appears in the diary, e.g. "zoe". */
  name: string;
  /** Watches this person was tagged on, chronological. */
  watches: DiaryWatch[];
  count: number;
  /** count / stats.totalWatches, 0-100, rounded. */
  sharePercent: number;
  /** 1-based competition rank among `stats.people` (ties share a rank). */
  rank: number;
  /** Other people with exactly the same count. */
  tiedWith: string[];
  /** Summed TMDB runtime per viewing; only covers `runtimeKnownFor` watches. */
  hours: number;
  minutes: number;
  runtimeKnownFor: number;
  /** Watches where this person was the only one tagged. */
  justUsCount: number;
  /** Every venue tied for the most watches (null locations ignored). */
  topVenues: VenueCount[];
  /** This person's count per month, over the same range as `stats.months`. */
  months: MonthBucket[];
  /** Every month tied for the most watches; empty if they have none. */
  peakMonths: MonthBucket[];
  /** Ranked favorites they were there for, deduped by title, best rank first. */
  sharedFavorites: DiaryWatch[];
  /** Watches together released this year or last (see `isNewRelease`). */
  newReleaseCount: number;
  /** Mean release year of watches together; null when there are none. */
  averageReleaseYear: number | null;
  /** Watches together per release decade, through the diary year's decade. */
  decades: DecadeBucket[];
  /** Oldest / newest release together (earliest watch wins a tie). */
  oldestWatch: DiaryWatch | null;
  newestWatch: DiaryWatch | null;
  /** Mean stars for new releases and for everything older; null if none rated. */
  newAverageRating: number | null;
  olderAverageRating: number | null;

  firstWatch: DiaryWatch | null;
  lastWatch: DiaryWatch | null;
}

/**
 * One person's answers to the year-end poll (`data/2026/ballots.ts`). Every
 * answer is optional; film titles match the diary CSV where the film is in it.
 */
export interface Ballot {
  /** Who answered, as tagged in the diary, or "jerry". */
  voter: string;
  bestPicture?: string;
  bestPerformance?: { actor: string; film?: string };
  /** Best rewatch or older film. */
  bestOlderFilm?: string;
  /** What Jerry should watch next. */
  recommendation?: string;
}
