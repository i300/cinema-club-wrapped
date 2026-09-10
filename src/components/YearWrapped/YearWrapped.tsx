import { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { calculateStats } from "../../utils/statistics";
import WelcomeSlide from "../slides/WelcomeSlide/WelcomeSlide";
import TotalMoviesSlide from "../slides/TotalMoviesSlide/TotalMoviesSlide";
import TopGenreSlide from "../slides/TopGenreSlide/TopGenreSlide";
import MostAttendedEventSlide from "../slides/MostAttendedEventSlide/MostAttendedEventSlide";
import TopHostSlide from "../slides/TopHostSlide/TopHostSlide";
import TopAttendeeSlide from "../slides/TopAttendeeSlide/TopAttendeeSlide";
import TopMoviesSlide from "../slides/TopMoviesSlide/TopMoviesSlide";
import StandoutReviewsSlide from "../slides/StandoutReviewsSlide/StandoutReviewsSlide";
import BustOfTheYearSlide from "../slides/BustOfTheYearSlide/BustOfTheYearSlide";
import SummarySlide from "../slides/SummarySlide/SummarySlide";
import DirectorsCommentarySlide from "../slides/DirectorsCommentarySlide/DirectorsCommentarySlide";
import ProgressBar from "../ProgressBar/ProgressBar";
import type { EnrichedMovie } from "../../types";

interface YearWrappedProps {
  /** Enriched movie data for the year */
  movies: EnrichedMovie[];
}

/**
 * YearWrapped - The swipeable slide deck for a single year
 */
const YearWrapped = ({ movies }: YearWrappedProps) => {
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);

  const stats = calculateStats(movies);

  const slides = [
    <WelcomeSlide key="welcome" />,
    <TotalMoviesSlide key="total" stats={stats} />,
    <TopGenreSlide key="genre" stats={stats} />,
    <MostAttendedEventSlide key="most-attended" stats={stats} />,
    <TopHostSlide key="top-host" stats={stats} />,
    <TopAttendeeSlide key="top-attendee" stats={stats} />,
    <StandoutReviewsSlide key="standout-reviews" stats={stats} />,
    <BustOfTheYearSlide key="bust" stats={stats} />,
    <TopMoviesSlide key="top-movies" stats={stats} />,
    <SummarySlide key="summary" stats={stats} />,
    <DirectorsCommentarySlide key="directors-commentary" />,
  ];

  useEffect(() => {
    const handleResize = () => {
      const containerWidth = containerRef.current?.offsetWidth || 1;
      const targetX = -index * containerWidth;
      x.set(targetX);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [index, x]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      let newIndex = -1;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        newIndex = Math.min(slides.length - 1, index + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        newIndex = Math.max(0, index - 1);
      } else {
        return;
      }

      setIndex(newIndex);
      const containerWidth = containerRef.current?.offsetWidth || 1;
      const targetX = -newIndex * containerWidth;
      animate(x, targetX, {
        type: "spring",
        stiffness: 300,
        damping: 30,
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [slides.length, index, x]);

  if (!stats) {
    return null;
  }

  return (
    <div className="w-full h-full flex flex-col justify-center items-center relative overflow-hidden scrollbar-custom">
      <ProgressBar totalSlides={slides.length} currentSlide={index} inset />

      <div className="w-full h-full pt-16 pb-2 max-md:pt-12 relative overflow-hidden">
        <motion.div
          className="flex h-full cursor-grab active:cursor-grabbing select-none"
          ref={containerRef}
          drag="x"
          dragElastic={0.1}
          dragDirectionLock
          dragMomentum={false}
          onDragEnd={(_, info) => {
            const containerWidth = containerRef.current?.offsetWidth || 1;
            const offset = info.offset.x;
            const velocity = info.velocity.x;
            let newIndex = index;
            // If fast swipe, use velocity
            if (Math.abs(velocity) > 500) {
              newIndex = velocity > 0 ? index - 1 : index + 1;
            }
            // Otherwise use offset threshold (30% of container width)
            else if (Math.abs(offset) > containerWidth * 0.3) {
              newIndex = offset > 0 ? index - 1 : index + 1;
            }
            // Clamp index
            newIndex = Math.max(0, Math.min(slides.length - 1, newIndex));
            setIndex(newIndex);

            const targetX = -newIndex * containerWidth;
            animate(x, targetX, {
              type: "spring",
              stiffness: 300,
              damping: 30,
            });
          }}
          style={{ x }}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              className="w-full h-full flex shrink-0 items-start md:justify-center md:items-center px-2"
            >
              {slide}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default YearWrapped;
