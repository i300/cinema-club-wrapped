import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { diary } from "../../data/2026/diary";
import { PICKER_PEOPLE } from "../../data/2026/pickerPeople";
import { ballots as realBallots } from "../../data/2026/ballots";
import { sampleBallots } from "../../data/2026/ballots.sample";
import tmdbData from "../../data/2026/tmdb.json";
import { calculateStats2026 } from "../../utils/stats2026";
import { calculatePersonStats2026 } from "../../utils/personStats2026";
import SlideDeck from "../SlideDeck/SlideDeck";
import PersonPicker from "../PersonPicker/PersonPicker";
import WelcomeSlide2026 from "../slides2026/WelcomeSlide2026";
import TotalFilmsSlide from "../slides2026/TotalFilmsSlide";
// import PaceSlide from "../slides2026/PaceSlide";
// import RegularsSlide from "../slides2026/RegularsSlide";
// import BiggestHangoutSlide from "../slides2026/BiggestHangoutSlide";
import SoloVsSocialSlide from "../slides2026/SoloVsSocialSlide";
// import DirectorStreakSlide from "../slides2026/DirectorStreakSlide";
// import FavoritesCountdownSlide from "../slides2026/FavoritesCountdownSlide";
// import TimeRankingSlide from "../slides2026/TimeRankingSlide";
// import FrequencySlide from "../slides2026/FrequencySlide";
// import { frequencyRanking } from "../slides2026/frequency";
import OpeningNightSlide from "../slides2026/person/OpeningNightSlide";
import TogetherSlide from "../slides2026/person/TogetherSlide";
import OurSpotSlide from "../slides2026/person/OurSpotSlide";
import OurMonthSlide from "../slides2026/person/OurMonthSlide";
import SharedFavoritesSlide from "../slides2026/person/SharedFavoritesSlide";
import YourCardSlide from "../slides2026/person/YourCardSlide";
import AwardsSlide from "../slides2026/poll/AwardsSlide";
import BestPictureSlide from "../slides2026/poll/BestPictureSlide";
import RecommendationsSlide from "../slides2026/poll/RecommendationsSlide";
import {
  showAwards,
  showBestPictureRace,
  showRecommendations,
} from "../slides2026/poll/types";
import {
  showOpeningNight,
  showOurMonth,
  showOurSpot,
  showSharedFavorites,
} from "../slides2026/person/visibility";
import type { TmdbLookup } from "../../types";

const tmdb = tmdbData as TmdbLookup;

/** `?sample-ballots` previews the poll slides with made-up answers (dev only). */
const ballots =
  import.meta.env.DEV &&
  new URLSearchParams(window.location.search).has("sample-ballots")
    ? sampleBallots
    : realBallots;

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
  const stats = useMemo(
    () => calculateStats2026(diary, tmdb),
    [],
  );
  // null until the viewer picks themselves in the PersonPicker.
  const [person, setPerson] = useState<string | null>(null);
  const personStats = useMemo(
    () => (person === null ? null : calculatePersonStats2026(stats, person)),
    [stats, person],
  );

  const pickerPeople = stats.people
    .filter((p) => PICKER_PEOPLE.includes(p.name))
    .map((p) => p.name)
    .sort((a, b) => a.localeCompare(b));

  // The viewer's own slides open the deck; each optional one is omitted when
  // there isn't enough data for it.
  const poll = { ballots, viewer: person ?? "", tmdb };
  const personSlides = personStats
    ? [
        <WelcomeSlide2026 key="welcome" person={personStats} stats={stats} />,
        <TogetherSlide
          key="person-together"
          person={personStats}
          stats={stats}
        />,
        <SoloVsSocialSlide key="solo-social" stats={stats} />,
        showOurSpot(personStats) && (
          <OurSpotSlide key="person-spot" person={personStats} stats={stats} />
        ),
        showOurMonth(personStats) && (
          <OurMonthSlide
            key="person-month"
            person={personStats}
            stats={stats}
          />
        ),
        showOpeningNight(personStats, stats) && (
          <OpeningNightSlide
            key="person-opening-night"
            person={personStats}
            stats={stats}
          />
        ),
        showSharedFavorites(personStats) && (
          <SharedFavoritesSlide
            key="person-favorites"
            person={personStats}
            stats={stats}
          />
        ),
        showAwards(ballots, personStats.name) && (
          <AwardsSlide key="poll-awards" {...poll} />
        ),
        showBestPictureRace(ballots) && (
          <BestPictureSlide key="poll-best-picture" {...poll} />
        ),
        showRecommendations(ballots) && (
          <RecommendationsSlide key="poll-recommendations" {...poll} />
        ),
        <YourCardSlide key="person-card" person={personStats} stats={stats} />,
      ].filter(Boolean)
    : [];

  const slides = [
    ...personSlides,
    <TotalFilmsSlide key="total" stats={stats} />,
    // stats.runtimeKnownFor > 0 && (
    //   <TimeRankingSlide
    //     key="time-ranking"
    //     stats={stats}
    //     viewer={person ?? undefined}
    //   />
    // ),
    // frequencyRanking(stats).length > 1 && (
    //   <FrequencySlide
    //     key="frequency"
    //     stats={stats}
    //     viewer={person ?? undefined}
    //   />
    // ),
    // <RegularsSlide key="regulars" stats={stats} />,
    // <BiggestHangoutSlide key="biggest" stats={stats} />,
    // <DirectorStreakSlide key="director" stats={stats} />,
    // <FavoritesCountdownSlide key="favorites" stats={stats} />,
  ].filter(Boolean);

  return (
    <AnimatePresence mode="wait">
      {person === null ? (
        <motion.div key="picker" className="w-full h-full" {...fade}>
          <PersonPicker people={pickerPeople} onSelect={setPerson} />
        </motion.div>
      ) : (
        <motion.div key="deck" className="w-full h-full" {...fade}>
          <SlideDeck slides={slides} className="cards-2026" variant="gala" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Wrapped2026;
