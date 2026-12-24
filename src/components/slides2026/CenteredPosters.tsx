import clsx from "clsx";
import MoviePoster from "../MoviePoster/MoviePoster";
import type { PosterLike } from "../../types";

interface CenteredPostersProps {
  movies: PosterLike[];
  /**
   * Width classes for each poster, sized like grid columns so a full row
   * fills the width (e.g. 4 per row with a 0.5rem gap:
   * "w-[calc((100%_-_1.5rem)/4)]").
   */
  itemClassName: string;
  className?: string;
}

/**
 * Posters that wrap like a grid but center any short row, so a handful of
 * posters doesn't sit against the left edge with empty space beside it.
 */
const CenteredPosters = ({
  movies,
  itemClassName,
  className,
}: CenteredPostersProps) => {
  if (movies.length === 0) return null;

  return (
    <div className={clsx("flex flex-wrap justify-center gap-2 w-full", className)}>
      {movies.map((movie, index) => (
        <MoviePoster
          key={movie.title ?? index}
          movie={movie}
          alt={movie.title}
          className={itemClassName}
        />
      ))}
    </div>
  );
};

export default CenteredPosters;
