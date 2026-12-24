import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import MonthBars from "./MonthBars";
import { t } from "../../i18n";
import { commaList, shortDate, longDate } from "./format";
import type { Stats2026 } from "../../types";

const PaceSlide = ({ stats }: { stats: Stats2026 }) => {
  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("pace.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">
        {stats.peakMonth
          ? t("pace.titlePeak", { month: stats.peakMonth.label })
          : t("pace.titleFallback")}
      </SlideTitle>

      <ScrollableFade className="flex flex-col items-center gap-6 w-full">
        <MonthBars
          months={stats.months}
          highlight={stats.peakMonth ? [stats.peakMonth.key] : []}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
          {stats.longestGap && (
            <div className="border border-white/12 bg-white/5 px-4 py-3 text-center">
              <p className="font-marquee text-3xl text-projector">
                {stats.longestGap.days}
              </p>
              <p className="text-xs text-mist mt-1">
                {t("pace.longestGap", {
                  from: shortDate(stats.longestGap.from),
                  to: shortDate(stats.longestGap.to),
                })}
              </p>
            </div>
          )}
          {stats.doubleFeatures.length > 0 && (
            <div className="border border-white/12 bg-white/5 px-4 py-3 text-center">
              <p className="font-marquee text-3xl text-projector">
                {stats.doubleFeatures.length}
              </p>
              <p className="text-xs text-mist mt-1">
                {t("pace.doubleFeatures", {
                  count: stats.doubleFeatures.length,
                  dates: commaList(
                    stats.doubleFeatures.map((day) => shortDate(day[0].date))
                  ),
                })}
              </p>
            </div>
          )}
          {stats.rewatches.length > 0 && (
            <div className="border border-white/12 bg-white/5 px-4 py-3 text-center">
              <p className="font-marquee text-3xl text-projector">
                {stats.rewatches.length}
              </p>
              <p className="text-xs text-mist mt-1">
                {t("pace.rewatches", {
                  count: stats.rewatches.length,
                  titles: commaList(stats.rewatches.map((r) => r.title)),
                })}
              </p>
            </div>
          )}
        </div>

        {stats.lastWatch && (
          <p className="text-xs text-mist italic self-start">
            {t("pace.diaryThrough", { date: longDate(stats.lastWatch.date) })}
          </p>
        )}
      </ScrollableFade>
    </Slide>
  );
};

export default PaceSlide;
