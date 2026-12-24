import { useState } from "react";
import { motion } from "framer-motion";

/** 6 columns x 2 rows of 2:3 posters, which makes the card exactly 2:1. */
const GRID_COLUMNS = 6;
const GRID_SIZE = GRID_COLUMNS * 2;

/** Fisher-Yates shuffle into a new array. */
const shuffle = <T,>(items: T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/**
 * Pick GRID_SIZE posters at random. A pool smaller than the grid is repeated,
 * reshuffled each pass, so the grid is always full.
 */
const pickPosters = (pool: string[]): string[] => {
  if (pool.length === 0) return [];
  const picked: string[] = [];
  while (picked.length < GRID_SIZE) picked.push(...shuffle(pool));
  return picked.slice(0, GRID_SIZE);
};

interface YearCardProps {
  /** The year the card leads to */
  year: number;
  /** Small caption under the year */
  label: string;
  /** TMDB poster paths to sample the background grid from */
  posters: string[];
  /** Called when the card is pressed */
  onClick: () => void;
}

/**
 * YearCard - Glass button for a year, backed by a random grid of that year's posters
 */
const YearCard = ({ year, label, posters, onClick }: YearCardProps) => {
  // Picked once per mount, so the grid doesn't reshuffle on re-render.
  const [grid] = useState(() => pickPosters(posters));

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="group relative flex-1 w-full aspect-2/1 overflow-hidden rounded-3xl border border-white/15 bg-white/8 backdrop-blur-xl shadow-slide cursor-pointer"
    >
      <div
        className="absolute inset-0 grid grid-cols-6 opacity-40 transition-opacity duration-300 group-hover:opacity-60"
        aria-hidden="true"
      >
        {grid.map((posterPath, index) => (
          <img
            key={`${posterPath}-${index}`}
            src={`https://image.tmdb.org/t/p/w185${posterPath}`}
            alt=""
            className="w-full h-full object-cover"
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-black/40" />
      <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/30" />

      <div className="relative flex h-full flex-col items-center justify-center gap-1 px-3">
        <span className="text-6xl md:text-8xl font-bold italic tracking-tight drop-shadow-lg">
          {year}
        </span>
        <span className="text-[0.7rem] md:text-sm uppercase tracking-[0.2em] md:tracking-[0.35em] text-white/80 text-center drop-shadow">
          {label}
        </span>
      </div>
    </motion.button>
  );
};

export default YearCard;
