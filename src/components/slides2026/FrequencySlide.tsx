import clsx from "clsx";
import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import ProfileImage from "../ProfileImage/ProfileImage";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import { t } from "../../i18n";
import type { Stats2026 } from "../../types";
import {
  everyLabel,
  frequencyRanking,
  FREQUENCY_MIN_WATCHES,
} from "./frequency";

interface FrequencySlideProps {
  stats: Stats2026;
  /** The viewer's tag, highlighted in the list. */
  viewer?: string;
}

/** How often each regular saw a movie with Jerry: median days between watches. */
const FrequencySlide = ({ stats, viewer }: FrequencySlideProps) => {
  const ranked = frequencyRanking(stats);
  const winner = ranked[0];
  if (!winner) return null;
  // Shorter gap, longer bar; the 1.15 keeps the rarest from shrinking to 0.
  const longest = Math.max(...ranked.map((p) => p.medianGapDays), 1);

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("frequency.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">
        {t("frequency.title", {
          name: winner.name,
          every: everyLabel(winner.medianGapDays),
        })}
      </SlideTitle>
      <p className="text-sm text-mist text-center mb-4 max-w-[46ch]">
        {t("frequency.subtitle", { min: FREQUENCY_MIN_WATCHES })}
      </p>

      <ScrollableFade className="flex flex-col gap-1 w-full max-h-[62vh] max-sm:max-h-none max-sm:flex-1 max-sm:min-h-0">
        {ranked.map((person, i) => {
          const isViewer = person.name === viewer;
          return (
            <div
              key={person.name}
              className={clsx(
                "grid grid-cols-[1.25rem_6.5rem_1fr_6.5rem] items-center gap-3 py-1.5 border-b border-white/8 max-sm:gap-2",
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
                    isViewer || (!viewer && i === 0)
                      ? "bg-marquee"
                      : "bg-projector"
                  )}
                  style={{
                    width: `${(1 - person.medianGapDays / (longest * 1.15)) * 100}%`,
                  }}
                />
              </div>
              <span className="font-marquee text-sm text-mist text-right whitespace-nowrap">
                {everyLabel(person.medianGapDays)}
              </span>
            </div>
          );
        })}
      </ScrollableFade>
    </Slide>
  );
};

export default FrequencySlide;
