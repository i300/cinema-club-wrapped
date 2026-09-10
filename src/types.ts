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
  id?: number;
}
