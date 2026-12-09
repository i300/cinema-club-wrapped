import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import StatCard from "../StatCard/StatCard";
import PosterGrid from "../PosterGrid/PosterGrid";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import type { Stats2026 } from "../../types";

const TotalFilmsSlide = ({ stats }: { stats: Stats2026 }) => {
  const seen = new Set<string>();
  const posters = stats.watches
    .filter((w) => {
      if (!w.tmdb?.posterPath || seen.has(w.title)) return false;
      seen.add(w.title);
      return true;
    })
    .map((w) => ({ posterPath: w.tmdb?.posterPath, title: w.title }))
    .slice(0, 12);

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>the year in numbers</SlideEyebrow>
      <SlideTitle variant="marquee">Films watched</SlideTitle>

      <ScrollableFade className="flex flex-col items-center gap-2 w-full max-sm:h-full">
        <div className="flex flex-col sm:flex-row gap-2 w-full">
          <StatCard>
            <p className="font-marquee text-6xl md:text-7xl font-semibold text-projector">
              {stats.totalWatches}
            </p>
            <p className="text-base text-white/90 mt-1">
              diary entries &middot; {stats.uniqueFilms} different films
            </p>
          </StatCard>
          <StatCard secondary className="gap-1">
            <p className="font-marquee text-4xl md:text-5xl font-semibold text-white">
              {stats.likedPercent}%
            </p>
            <p className="text-sm text-mist">
              liked &mdash; {stats.likedCount} of {stats.totalWatches}
            </p>
            {stats.runtimeKnownFor > 0 && (
              <p className="text-sm text-white/80 mt-2">
                {stats.totalHours} hours {stats.totalMinutes} minutes of runtime
              </p>
            )}
          </StatCard>
        </div>

        <PosterGrid movies={posters} cols="4" />
      </ScrollableFade>
    </Slide>
  );
};

export default TotalFilmsSlide;
