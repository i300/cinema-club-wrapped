import clsx from "clsx";
import type { PosterLike } from "../../types";

interface GalaPosterProps {
  movie: PosterLike;
  /** Sets the width; the height follows from the 2:3 shape. */
  className?: string;
  /** Leave the fallback card blank, for posters too small to hold a title. */
  small?: boolean;
}

/**
 * A poster in a thin gold frame. A film with no cached poster gets a black and
 * gold title card instead, so a layout never has a hole in it.
 */
const GalaPoster = ({ movie, className, small = false }: GalaPosterProps) => (
  <div
    className={clsx(
      "aspect-2/3 shrink-0 overflow-hidden border border-leaf/50 outline-1 -outline-offset-4 outline-leaf/20 bg-[#17140f]",
      className
    )}
  >
    {movie.posterPath ? (
      <img
        src={`https://image.tmdb.org/t/p/${small ? "w185" : "w500"}${movie.posterPath}`}
        alt={movie.title ?? ""}
        draggable={false}
        className="w-full h-full object-cover"
      />
    ) : (
      !small && (
        <div className="w-full h-full flex items-end p-2.5 font-josefin font-semibold uppercase text-[11px] leading-tight tracking-[0.06em] text-champagne">
          {movie.title}
        </div>
      )
    )}
  </div>
);

export default GalaPoster;
