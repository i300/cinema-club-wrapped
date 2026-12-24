import clsx from "clsx";
import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import MoviePoster from "../MoviePoster/MoviePoster";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import { companions, posterOf } from "./format";
import { t } from "../../i18n";
import type { Stats2026 } from "../../types";

const FavoritesCountdownSlide = ({ stats }: { stats: Stats2026 }) => {
  const rewatchTitles = new Set(stats.rewatches.map((r) => r.title));

  const caption = (title: string, people: string[]) =>
    rewatchTitles.has(title) ? t("favorites.watchedTwice") : companions(people);

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("favorites.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">
        {t("favorites.title", { count: stats.favorites.length })}
      </SlideTitle>

      <ScrollableFade className="flex flex-col w-full max-h-[64vh] max-sm:max-h-none max-sm:flex-1 max-sm:min-h-0">
        {stats.favorites.map((watch, i) => {
          const isTop = i === 0;
          return (
            <div
              key={watch.title}
              className={clsx(
                "grid items-center gap-3 py-3 border-b border-white/8",
                "grid-cols-[2.5rem_1fr_auto] max-sm:grid-cols-[2rem_1fr]",
                isTop && "bg-white/6 border-b-0 -mx-2 px-2"
              )}
            >
              <span
                className={clsx(
                  "font-marquee font-bold text-center",
                  isTop ? "text-3xl text-projector" : "text-xl text-mist"
                )}
              >
                {watch.favoriteRank}
              </span>

              <div className="flex items-center gap-3 min-w-0">
                {isTop && watch.tmdb?.posterPath && (
                  <MoviePoster movie={posterOf(watch)} className="w-12 shrink-0" />
                )}
                <span
                  className={clsx(
                    "font-marquee truncate",
                    isTop ? "text-lg text-white" : "text-base text-white/90"
                  )}
                >
                  {watch.title}
                </span>
              </div>

              <span className="text-xs text-mist text-right whitespace-nowrap max-sm:col-start-2 max-sm:text-left">
                {caption(watch.title, watch.people)}
              </span>
            </div>
          );
        })}
      </ScrollableFade>
    </Slide>
  );
};

export default FavoritesCountdownSlide;
