import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { diary } from "../../data/2026/diary";
import tmdbData from "../../data/2026/tmdb.json";
import { calculateStats2026 } from "../../utils/stats2026";
import SlideDeck from "../SlideDeck/SlideDeck";
import PersonPicker from "../PersonPicker/PersonPicker";
import WelcomeSlide2026 from "../slides2026/WelcomeSlide2026";
import TotalFilmsSlide from "../slides2026/TotalFilmsSlide";
import PaceSlide from "../slides2026/PaceSlide";
import RegularsSlide from "../slides2026/RegularsSlide";
import BiggestHangoutSlide from "../slides2026/BiggestHangoutSlide";
import SoloVsSocialSlide from "../slides2026/SoloVsSocialSlide";
import DecadesSlide from "../slides2026/DecadesSlide";
import DirectorStreakSlide from "../slides2026/DirectorStreakSlide";
import FavoritesCountdownSlide from "../slides2026/FavoritesCountdownSlide";
import type { TmdbLookup } from "../../types";

/** Minimum films watched with Jerry to appear in the "who are you?" picker. */
const PICKER_MIN_WATCHES = 3;

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.35, ease: "easeInOut" },
} as const;

/**
 * Wrapped2026 - "Movies with Jerry Wrapped". The viewer first picks who they
 * are, then gets the deck. Every slide is derived from the diary CSV;
 * `tmdb.json` is an optional poster/runtime cache.
 */
const Wrapped2026 = () => {
  const stats = calculateStats2026(diary, tmdbData as TmdbLookup);
  // null until the viewer picks themselves in the PersonPicker.
  const [person, setPerson] = useState<string | null>(null);

  const pickerPeople = stats.people
    .filter((p) => p.count >= PICKER_MIN_WATCHES)
    .map((p) => p.name)
    .sort((a, b) => a.localeCompare(b));

  const slides = [
    <WelcomeSlide2026 key="welcome" stats={stats} />,
    <TotalFilmsSlide key="total" stats={stats} />,
    <PaceSlide key="pace" stats={stats} />,
    <RegularsSlide key="regulars" stats={stats} />,
    <BiggestHangoutSlide key="biggest" stats={stats} />,
    <SoloVsSocialSlide key="solo-social" stats={stats} />,
    <DecadesSlide key="decades" stats={stats} />,
    <DirectorStreakSlide key="director" stats={stats} />,
    <FavoritesCountdownSlide key="favorites" stats={stats} />,
  ];

  // TODO: per-person slides for `person` go at the front of the deck.
  return (
    <AnimatePresence mode="wait">
      {person === null ? (
        <motion.div key="picker" className="w-full h-full" {...fade}>
          <PersonPicker people={pickerPeople} onSelect={setPerson} />
        </motion.div>
      ) : (
        <motion.div key="deck" className="w-full h-full" {...fade}>
          <SlideDeck slides={slides} className="cards-2026" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Wrapped2026;
