import clsx from "clsx";
import type { ReactNode } from "react";
import type { PosterLike } from "../../types";

interface MoviePosterProps {
  /** Movie object with posterPath, or just the posterPath string */
  movie: PosterLike | string | null | undefined;
  /** Alt text for the image (defaults to movie.title) */
  alt?: string;
  /** Additional classes for the container */
  className?: string;
  /** Fallback content when no poster (defaults to null) */
  fallback?: ReactNode;
}

/**
 * MoviePoster - Displays a movie poster image
 */
const MoviePoster = ({
  movie,
  alt,
  className,
  fallback = null,
}: MoviePosterProps) => {
  const posterPath = typeof movie === "string" ? movie : movie?.posterPath;
  const altText =
    alt || (typeof movie === "object" ? movie?.title : "Movie poster");

  if (!posterPath) {
    return fallback;
  }

  const posterUrl = `https://image.tmdb.org/t/p/w500${posterPath}`;

  return (
    <div
      className={clsx("aspect-2/3 rounded overflow-hidden shrink-0", className)}
    >
      <img
        src={posterUrl}
        alt={altText}
        className="w-full h-full object-cover object-center"
      />
    </div>
  );
};

export default MoviePoster;
