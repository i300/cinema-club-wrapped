import clsx from "clsx";
import Slide, { SlideTitle, SlideEyebrow } from "../../Slide";
import MoviePoster from "../../MoviePoster/MoviePoster";
import ScrollableFade from "../../ScrollableFade/ScrollableFade";
import { t } from "../../../i18n";
import { longDate, posterOf } from "../format";
import type { PersonSlideProps } from "./types";

const SharedFavoritesSlide = ({ person, stats }: PersonSlideProps) => {
  const shared = person.sharedFavorites;
  const hasNumberOne = shared[0]?.favoriteRank === 1;

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("person.sharedFavorites.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">
        {t("person.sharedFavorites.title", {
          shared: shared.length,
          total: stats.favorites.length,
        })}
      </SlideTitle>

      <ScrollableFade className="flex flex-col w-full max-h-[64vh] max-sm:max-h-none max-sm:flex-1 max-sm:min-h-0">
        {shared.map((watch, i) => {
          const isHero = hasNumberOne && i === 0;
          // A rewatch may have been seen together more than once; show the first.
          const together = person.watches.find((w) => w.title === watch.title);
          return (
            <div
              key={watch.title}
              className={clsx(
                "grid grid-cols-[2.5rem_auto_1fr] items-center gap-3 py-2.5 border-b border-white/8 max-sm:grid-cols-[2rem_auto_1fr]",
                isHero && "bg-white/6 border-b-0 -mx-2 px-2 py-3 mb-1",
              )}
            >
              <span
                className={clsx(
                  "font-marquee font-bold text-center",
                  isHero ? "text-3xl text-projector" : "text-xl text-mist",
                )}
              >
                {watch.favoriteRank}
              </span>
              <MoviePoster
                movie={posterOf(watch)}
                className={isHero ? "w-14" : "w-9"}
                fallback={<span className={isHero ? "w-14" : "w-9"} />}
              />
              <div className="min-w-0">
                {isHero && (
                  <p className="font-marquee uppercase tracking-[0.1em] text-[0.65rem] text-marquee">
                    {t("person.sharedFavorites.numberOne")}
                  </p>
                )}
                <p
                  className={clsx(
                    "font-marquee truncate",
                    isHero ? "text-xl text-white" : "text-base text-white/90",
                  )}
                >
                  {watch.title}
                </p>
                {together && (
                  <p className="text-xs text-mist">{longDate(together.date)}</p>
                )}
              </div>
            </div>
          );
        })}
      </ScrollableFade>
    </Slide>
  );
};

export default SharedFavoritesSlide;
