import clsx from "clsx";
import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import { shortDate, longDate } from "./format";
import type { Stats2026 } from "../../types";

const PaceSlide = ({ stats }: { stats: Stats2026 }) => {
  const maxCount = Math.max(1, ...stats.months.map((m) => m.count));

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>pace</SlideEyebrow>
      <SlideTitle variant="marquee">
        {stats.peakMonth
          ? `${stats.peakMonth.label} was the busiest month`
          : "How the year was paced"}
      </SlideTitle>

      <ScrollableFade className="flex flex-col items-center gap-6 w-full">
        <div className="flex items-end gap-1.5 w-full h-40 px-1">
          {stats.months.map((m) => {
            const isPeak = stats.peakMonth?.key === m.key;
            return (
              <div
                key={m.key}
                className="flex-1 flex flex-col items-center justify-end h-full gap-1.5"
              >
                <span
                  className={clsx(
                    "font-marquee text-sm",
                    isPeak ? "text-marquee" : "text-white/80"
                  )}
                >
                  {m.count}
                </span>
                <div
                  className={clsx(
                    "w-full max-w-[44px] rounded-t-sm",
                    isPeak ? "bg-marquee" : "bg-projector/80"
                  )}
                  style={{
                    height: `${Math.max(4, (m.count / maxCount) * 100)}%`,
                  }}
                />
                <span className="font-marquee text-[0.7rem] text-mist uppercase">
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
          {stats.longestGap && (
            <div className="border border-white/12 bg-white/5 px-4 py-3 text-center">
              <p className="font-marquee text-3xl text-projector">
                {stats.longestGap.days}
              </p>
              <p className="text-xs text-mist mt-1">
                day gap &mdash; {shortDate(stats.longestGap.from)} to{" "}
                {shortDate(stats.longestGap.to)}
              </p>
            </div>
          )}
          {stats.doubleFeatures.length > 0 && (
            <div className="border border-white/12 bg-white/5 px-4 py-3 text-center">
              <p className="font-marquee text-3xl text-projector">
                {stats.doubleFeatures.length}
              </p>
              <p className="text-xs text-mist mt-1">
                two-movie{" "}
                {stats.doubleFeatures.length === 1 ? "day" : "days"} &mdash;{" "}
                {stats.doubleFeatures
                  .map((day) => shortDate(day[0].date))
                  .join(", ")}
              </p>
            </div>
          )}
          {stats.rewatches.length > 0 && (
            <div className="border border-white/12 bg-white/5 px-4 py-3 text-center">
              <p className="font-marquee text-3xl text-projector">
                {stats.rewatches.length}
              </p>
              <p className="text-xs text-mist mt-1">
                {stats.rewatches.length === 1 ? "film" : "films"} watched twice
                &mdash; {stats.rewatches.map((r) => r.title).join(", ")}
              </p>
            </div>
          )}
        </div>

        {stats.lastWatch && (
          <p className="text-xs text-mist italic self-start">
            Diary runs through {longDate(stats.lastWatch.date)}.
          </p>
        )}
      </ScrollableFade>
    </Slide>
  );
};

export default PaceSlide;
