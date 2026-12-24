import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import GalaPoster from "../gala/GalaPoster";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import useScreenSize from "../../hooks/useScreenSize";
import type { PosterLike } from "../../types";

interface PosterWallProps {
  /** Every poster on the full wall, in order. */
  movies: PosterLike[];
  /** Titles that stay when the wall narrows. */
  kept: Set<string>;
  /** Fade the other posters out one at a time, leaving gaps. */
  fading: boolean;
  /** Seconds between one poster starting to fade and the next. */
  fadeStep: number;
  /** Show only the kept posters, with the gaps closed. */
  narrowed: boolean;
  /** Shrink the posters until they all fit, instead of letting them scroll. */
  fit: boolean;
  /** Glide posters to their new places when the layout changes. */
  animated: boolean;
}

const GAP = 8;

/** Columns of the scrolling grid, and the fewest a fitted wall uses. */
const BASE_COLUMNS = { mobile: 3, desktop: 7 };

/** The fewest columns (so the largest posters) that fit `count` in the box. */
const fitColumns = (
  count: number,
  { width, height }: { width: number; height: number },
  min: number
): number => {
  for (let columns = min; columns < count; columns++) {
    const posterHeight = ((width - GAP * (columns - 1)) / columns) * 1.5;
    const rows = Math.ceil(count / columns);
    if (rows * posterHeight + GAP * (rows - 1) <= height) return columns;
  }
  return Math.max(min, count);
};

/** A fixed but scattered order, so posters don't vanish row by row. */
const scatter = (title: string): number => {
  let hash = 7;
  for (const char of title) hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  return hash;
};

/**
 * A grid of posters that can drop down to a chosen few: the others fade out
 * one by one, then the kept ones close ranks and grow into the space.
 */
const PosterWall = ({
  movies,
  kept,
  fading,
  fadeStep,
  narrowed,
  fit,
  animated,
}: PosterWallProps) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const { mobile } = useScreenSize();

  // The box's size only matters while fitting.
  useEffect(() => {
    const element = boxRef.current;
    if (!element || !fit) return;
    const observer = new ResizeObserver(() =>
      setBox({ width: element.clientWidth, height: element.clientHeight })
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [fit]);

  const isKept = (movie: PosterLike) => kept.has(movie.title ?? "");
  const shown = narrowed ? movies.filter(isKept) : movies;
  const fadeOrder = movies
    .filter((movie) => !isKept(movie))
    .map((movie) => movie.title ?? "")
    .sort((a, b) => scatter(a) - scatter(b));
  const base = mobile ? BASE_COLUMNS.mobile : BASE_COLUMNS.desktop;
  const columns = fit ? fitColumns(shown.length, box, base) : base;

  return (
    <div ref={boxRef} className="w-full flex-1 min-h-0">
      <ScrollableFade className="w-full h-full" fadeDistance={28}>
        <div
          className="relative grid"
          style={{
            gap: GAP,
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          }}
        >
          {shown.map((movie) => (
            <motion.div
              key={movie.title}
              layout={animated}
              initial={false}
              animate={{ opacity: fading && !isKept(movie) ? 0 : 1 }}
              transition={{
                opacity: {
                  duration: 0.35,
                  delay: fadeOrder.indexOf(movie.title ?? "") * fadeStep,
                },
                // The full wall snaps into its fitted columns; only the
                // narrowed one glides.
                layout: { duration: narrowed ? 0.9 : 0, ease: "easeInOut" },
              }}
            >
              {/* Posters that never grow load at thumbnail size. */}
              <GalaPoster movie={movie} small={!isKept(movie)} />
            </motion.div>
          ))}
        </div>
      </ScrollableFade>
    </div>
  );
};

export default PosterWall;
