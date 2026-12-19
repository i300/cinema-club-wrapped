import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import StatCard from "../StatCard/StatCard";
import PosterGrid from "../PosterGrid/PosterGrid";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import { t } from "../../i18n";
import { percent } from "./format";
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
      <SlideEyebrow>{t("totalFilms.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">{t("totalFilms.title")}</SlideTitle>

      <div className="flex flex-col sm:flex-row gap-2 w-full">
        <StatCard>
          <p className="font-marquee text-6xl md:text-7xl font-semibold text-projector">
            {stats.totalWatches}
          </p>
          <p className="text-base text-white/90 mt-1">
            {t("totalFilms.entries", { unique: stats.uniqueFilms })}
          </p>
        </StatCard>
        <StatCard secondary className="gap-1">
          <p className="font-marquee text-4xl md:text-5xl font-semibold text-white">
            {percent(stats.likedPercent)}
          </p>
          <p className="text-sm text-mist">
            {t("totalFilms.liked", {
              liked: stats.likedCount,
              total: stats.totalWatches,
            })}
          </p>
          {stats.runtimeKnownFor > 0 && (
            <p className="text-sm text-white/80 mt-2">
              {t("totalFilms.runtime", {
                hours: stats.totalHours,
                minutes: stats.totalMinutes,
              })}
            </p>
          )}
        </StatCard>
      </div>

      {/* The numbers stay put; only the posters scroll on short screens. */}
      <ScrollableFade className="w-full mt-2 max-h-[44vh] max-sm:max-h-none max-sm:flex-1 max-sm:min-h-0">
        <PosterGrid movies={posters} cols="4" />
      </ScrollableFade>
    </Slide>
  );
};

export default TotalFilmsSlide;
