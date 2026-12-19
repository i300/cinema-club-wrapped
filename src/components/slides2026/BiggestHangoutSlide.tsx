import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import MoviePoster from "../MoviePoster/MoviePoster";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import { longDateWithYear, nameList, posterOf } from "./format";
import { t } from "../../i18n";
import type { Stats2026 } from "../../types";

const BiggestHangoutSlide = ({ stats }: { stats: Stats2026 }) => {
  const watch = stats.biggestWatch;

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("biggestHangout.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">
        {watch
          ? t("biggestHangout.title", { count: watch.people.length })
          : t("biggestHangout.titleFallback")}
      </SlideTitle>

      {watch && (
        <ScrollableFade className="w-full">
          <div className="flex items-stretch bg-white/5 border border-white/12 max-sm:flex-col">
            <div className="flex-1 p-5 flex gap-4">
              {watch.tmdb?.posterPath && (
                <MoviePoster movie={posterOf(watch)} className="w-20 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="font-marquee uppercase tracking-[0.1em] text-[0.7rem] text-projector">
                  {longDateWithYear(watch.date)}
                </p>
                <p className="font-marquee text-2xl text-white leading-tight mt-1">
                  {watch.title}
                </p>
                <p className="text-sm text-mist mt-0.5">
                  {watch.liked
                    ? t("biggestHangout.liked")
                    : t("biggestHangout.disliked")}
                </p>
                <p className="text-sm text-white/80 mt-3 leading-relaxed">
                  {nameList(watch.people)}
                </p>
              </div>
            </div>
            <div className="w-32 shrink-0 flex flex-col items-center justify-center text-center border-l border-dashed border-white/20 p-4 max-sm:w-full max-sm:border-l-0 max-sm:border-t">
              <p className="font-marquee text-5xl font-bold text-projector leading-none">
                {watch.people.length}
              </p>
              <p className="font-marquee uppercase tracking-[0.08em] text-[0.62rem] text-mist mt-2">
                {t("biggestHangout.peopleInRoom")}
              </p>
            </div>
          </div>
        </ScrollableFade>
      )}
    </Slide>
  );
};

export default BiggestHangoutSlide;
