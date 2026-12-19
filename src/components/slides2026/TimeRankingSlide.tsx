import clsx from "clsx";
import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import ProfileImage from "../ProfileImage/ProfileImage";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import { t } from "../../i18n";
import { hm } from "./format";
import type { DiaryPerson, Stats2026 } from "../../types";

/** A neck-and-neck finish worth calling out, in minutes. */
const PHOTO_FINISH_MINUTES = 30;

const subtitle = (ranked: DiaryPerson[]): string | null => {
  const [first, second, third] = ranked;
  if (!first || !second) return null;
  // Call out the closest race near the top of the list.
  for (const [a, b] of [
    [first, second],
    [second, third],
  ] as const) {
    if (!b) continue;
    const gap = a.minutes - b.minutes;
    if (gap > 0 && gap <= PHOTO_FINISH_MINUTES) {
      return t("timeRanking.edgedOut", {
        leader: a.name,
        runnerUp: b.name,
        count: gap,
      });
    }
  }
  return t("timeRanking.spent", { name: first.name, time: hm(first.minutes) });
};

interface TimeRankingSlideProps {
  stats: Stats2026;
  /** The viewer's tag, highlighted in the list. */
  viewer?: string;
}

/** Everyone Jerry watched with, ranked by minutes of movie rather than count. */
const TimeRankingSlide = ({ stats, viewer }: TimeRankingSlideProps) => {
  const ranked = stats.people
    .filter((p) => p.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes || a.name.localeCompare(b.name));
  const top = ranked[0]?.minutes ?? 1;
  const line = subtitle(ranked);

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("timeRanking.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">{t("timeRanking.title")}</SlideTitle>
      {line && (
        <p className="text-sm text-mist text-center mb-4 max-w-[46ch]">
          {line}
        </p>
      )}

      <ScrollableFade className="flex flex-col gap-1 w-full max-h-[62vh] max-sm:max-h-none max-sm:flex-1 max-sm:min-h-0">
        {ranked.map((person, i) => {
          const isViewer = person.name === viewer;
          return (
            <div
              key={person.name}
              className={clsx(
                "grid grid-cols-[1.25rem_6.5rem_1fr_4.5rem] items-center gap-3 py-1.5 border-b border-white/8 max-sm:gap-2",
                isViewer && "bg-white/8 -mx-2 px-2"
              )}
            >
              <span className="font-marquee text-xs text-mist text-right">
                {i + 1}
              </span>
              <div className="flex items-center gap-2 min-w-0">
                <ProfileImage
                  name={person.name}
                  className="w-7 h-7 shrink-0"
                  small
                />
                <span
                  className={clsx(
                    "font-marquee text-sm lowercase truncate",
                    isViewer ? "text-projector" : "text-white"
                  )}
                >
                  {person.name}
                </span>
              </div>
              <div className="h-2.5 bg-white/10 rounded-sm overflow-hidden">
                <div
                  className={clsx(
                    "h-full rounded-sm",
                    isViewer || (!viewer && i < 3)
                      ? "bg-marquee"
                      : "bg-projector"
                  )}
                  style={{ width: `${(person.minutes / top) * 100}%` }}
                />
              </div>
              <span className="font-marquee text-sm text-mist text-right whitespace-nowrap">
                {hm(person.minutes)}
              </span>
            </div>
          );
        })}
      </ScrollableFade>
    </Slide>
  );
};

export default TimeRankingSlide;
