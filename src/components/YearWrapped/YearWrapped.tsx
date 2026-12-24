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
import SlideDeck from "../SlideDeck/SlideDeck";
import type { EnrichedMovie } from "../../types";

interface YearWrappedProps {
  /** Enriched movie data for the year */
  movies: EnrichedMovie[];
}

/**
 * YearWrapped - The 2025 club slide deck.
 */
const YearWrapped = ({ movies }: YearWrappedProps) => {
  const stats = calculateStats(movies);

  if (!stats) {
    return null;
  }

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

  return <SlideDeck slides={slides} />;
};

export default YearWrapped;
