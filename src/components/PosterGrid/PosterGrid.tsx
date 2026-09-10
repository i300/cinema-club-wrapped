import clsx from "clsx";
import MoviePoster from "../MoviePoster/MoviePoster";
import type { PosterLike } from "../../types";

interface PosterGridProps {
  /** Array of movie objects with posterPath */
  movies: PosterLike[] | null | undefined;
  /** Additional classes for the grid container */
  className?: string;
  /** Column configuration: "4" (default), "6", "3", or custom tailwind classes */
  cols?: string;
}

/**
 * PosterGrid - Displays a responsive grid of movie posters
 */
const PosterGrid = ({ movies, className, cols = "4" }: PosterGridProps) => {
  if (!movies || movies.length === 0) return null;

  const colsClass =
    cols === "6"
      ? "grid-cols-3 sm:grid-cols-6"
      : cols === "4"
      ? "grid-cols-4 sm:grid-cols-6"
      : cols === "3"
      ? "grid-cols-3 sm:grid-cols-6"
      : cols;

  return (
    <div className={clsx("grid gap-2 w-full", colsClass, className)}>
      {movies.map((movie, index) => (
        <MoviePoster
          key={movie.title ?? index}
          movie={movie}
          alt={movie.title}
        />
      ))}
    </div>
  );
};

export default PosterGrid;
