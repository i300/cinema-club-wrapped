import clsx from "clsx";
import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import { t } from "../../i18n";
import Trans from "../../i18n/Trans";
import type { Stats2026 } from "../../types";

const DecadesSlide = ({ stats }: { stats: Stats2026 }) => {
  const maxCount = Math.max(1, ...stats.decades.map((d) => d.count));
  const currentDecade = stats.firstWatch
    ? Math.floor(new Date(`${stats.firstWatch.date}T00:00:00Z`).getUTCFullYear() / 10) * 10
    : null;

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("decades.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">{t("decades.title")}</SlideTitle>

      <ScrollableFade className="flex flex-col gap-2.5 w-full">
        {stats.decades.map((d) => {
          const isNow = d.decade === currentDecade;
          return (
            <div
              key={d.decade}
              className="grid grid-cols-[3.5rem_1fr_1.75rem] items-center gap-3"
            >
              <span className="font-marquee text-sm text-white">{d.label}</span>
              <div className="h-5 bg-white/10 rounded-sm overflow-hidden">
                <div
                  className={clsx(
                    "h-full rounded-sm",
                    isNow ? "bg-projector" : "bg-mist/60"
                  )}
                  style={{ width: `${Math.max(3, (d.count / maxCount) * 100)}%` }}
                />
              </div>
              <span className="font-marquee text-sm text-mist text-right">
                {d.count}
              </span>
            </div>
          );
        })}

        <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 text-sm text-mist">
          {stats.oldestWatch && (
            <span>
              <Trans
                k="decades.oldest"
                vars={{
                  title: stats.oldestWatch.title,
                  year: stats.oldestWatch.releaseYear,
                }}
                components={{ hl: <span className="text-white" /> }}
              />
            </span>
          )}
          {stats.releasedThisYear > 0 && (
            <span>
              <Trans
                k="decades.releasedThisYear"
                vars={{ count: stats.releasedThisYear }}
                components={{ hl: <span className="text-white" /> }}
              />
            </span>
          )}
        </div>
      </ScrollableFade>
    </Slide>
  );
};

export default DecadesSlide;
