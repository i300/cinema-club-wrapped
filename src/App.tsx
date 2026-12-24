import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import enrichedMovies2025Data from "./data/2025/enriched-movies.json";
import AppBackground from "./components/AppBackground/AppBackground";
import BackButton from "./components/BackButton/BackButton";
import LandingPage from "./components/LandingPage/LandingPage";
import YearWrapped from "./components/YearWrapped/YearWrapped";
import Wrapped2026 from "./components/Wrapped2026/Wrapped2026";
import ComingSoon from "./components/ComingSoon/ComingSoon";
import { useYearRoute } from "./hooks/useYearRoute";
import type { EnrichedMovie } from "./types";

const enrichedMovies2025 = enrichedMovies2025Data as EnrichedMovie[];

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.35, ease: "easeInOut" },
} as const;

function App() {
  // null means the landing page is showing
  const [year, setYear] = useYearRoute();

  useEffect(() => {
    if (year === null) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setYear(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [year, setYear]);

  return (
    <div className="w-full h-full relative overflow-hidden">
      <AppBackground theme={year ?? "landing"} />

      <div className="w-full h-full relative">
        <AnimatePresence mode="wait">
          {year === null ? (
            <motion.div key="landing" className="w-full h-full" {...fade}>
              <LandingPage onSelectYear={setYear} />
            </motion.div>
          ) : (
            <motion.div key={year} className="w-full h-full" {...fade}>
              {year === 2025 ? (
                <YearWrapped movies={enrichedMovies2025} />
              ) : year === 2026 ? (
                <Wrapped2026 />
              ) : (
                <ComingSoon year={year} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {year !== null && (
        <BackButton
          onClick={() => setYear(null)}
          variant={year === 2026 ? "gala" : "default"}
        />
      )}
    </div>
  );
}

export default App;
