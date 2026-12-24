import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import GalaPoster from "../gala/GalaPoster";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import useScreenSize from "../../hooks/useScreenSize";
import type { PosterLike } from "../../types";

interface PosterWallProps {
  /** Every poster on the full wall, in order. */
  movies: PosterLike[];
  /** Titles that stay when the wall narrows. */
  kept: Set<string>;
  /** Show only the kept posters. */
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

/**
 * A grid of posters that can drop down to a chosen few: the others fade out,
 * then the kept ones close ranks and grow into the space.
 */
const PosterWall = ({
  movies,
  kept,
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
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((movie) => (
              <motion.div
                key={movie.title}
                layout={animated}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{
                  duration: 0.5,
                  // The full wall snaps into its fitted columns; only the
                  // narrowed one glides.
                  layout: {
                    duration: narrowed ? 0.9 : 0,
                    ease: "easeInOut",
                    // Let the others fade before closing ranks.
                    delay: narrowed && fit ? 0.4 : 0,
                  },
                }}
              >
                {/* Posters that never grow load at thumbnail size. */}
                <GalaPoster movie={movie} small={!isKept(movie)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ScrollableFade>
    </div>
  );
};

export default PosterWall;
