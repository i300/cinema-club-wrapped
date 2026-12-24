import GalaSlide, { GalaLabel, GalaStat, GalaTitle } from "../gala/GalaSlide";
import GalaPoster from "../gala/GalaPoster";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import { t } from "../../i18n";
import { hoursMinutes, percent, uniquePosters } from "./format";
import type { Stats2026 } from "../../types";

const TotalFilmsSlide = ({ stats }: { stats: Stats2026 }) => (
  <GalaSlide
    fill
    sunburst="-top-[378px] md:-top-[360px]"
    className="max-w-[820px] gap-3.5 md:gap-5"
  >
    <div className="flex flex-col items-center gap-1 text-center">
      <GalaLabel className="tracking-[0.3em]!">{t("totalFilms.eyebrow")}</GalaLabel>
      <GalaTitle className="mt-1">{t("totalFilms.title")}</GalaTitle>
      <p className="font-bodoni font-bold text-[104px] leading-none text-champagne">
        {stats.totalWatches}
      </p>
      <p className="text-sm tracking-[0.04em]">
        {t("totalFilms.entries", { unique: stats.uniqueFilms })}
      </p>
    </div>

    <div className="flex w-full max-w-[520px] border-y border-leaf/45 divide-x divide-leaf/25">
      <GalaStat
        className="flex-1"
        value={percent(stats.likedPercent)}
        label={t("totalFilms.liked", {
          liked: stats.likedCount,
          total: stats.totalWatches,
        })}
      />
      {stats.runtimeKnownFor > 0 && (
        <GalaStat
          className="flex-1"
          value={hoursMinutes(stats.totalHours, stats.totalMinutes)}
          label={t("totalFilms.runtime")}
        />
      )}
    </div>

    {/* The numbers stay put; only the posters scroll on short screens. */}
    <ScrollableFade className="w-full flex-1 min-h-0" fadeDistance={28}>
      <div className="grid grid-cols-4 md:grid-cols-6 gap-[7px] md:gap-2.5">
        {uniquePosters(stats.watches, 12).map((movie) => (
          <GalaPoster key={movie.title} movie={movie} />
        ))}
      </div>
    </ScrollableFade>
  </GalaSlide>
);

export default TotalFilmsSlide;
