import Slide, { SlideTitle, SlideEyebrow } from "../../Slide";
import StatCard from "../../StatCard/StatCard";
import CenteredPosters from "../CenteredPosters";
import ScrollableFade from "../../ScrollableFade/ScrollableFade";
import { t } from "../../../i18n";
import { andList, hoursMinutes, percent, uniquePosters } from "../format";
import type { PersonStats2026 } from "../../../types";
import type { PersonSlideProps } from "./types";

/** Only worth bragging about near the top of the list. */
const RANK_LINE_MAX = 5;

const rankLine = (person: PersonStats2026): string | null => {
  if (person.rank > RANK_LINE_MAX) return null;
  if (person.tiedWith.length > 0) {
    return t("person.together.rankTied", {
      rank: person.rank,
      names: andList(person.tiedWith),
    });
  }
  if (person.rank === 1) return t("person.together.rankFirst");
  return t("person.together.rank", { rank: person.rank });
};

/**
 * Styled after the year-wide "the year in numbers" slide: a primary card for
 * the count, a secondary card for share of year, rank and time, then posters.
 */
const TogetherSlide = ({ person }: PersonSlideProps) => {
  const rank = rankLine(person);
  // Every distinct film we saw together (a rewatch shows once).
  const posters = uniquePosters(person.watches);

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("person.together.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">
        {t("person.together.title", { count: person.count })}
      </SlideTitle>

      <div className="flex flex-col sm:flex-row gap-2 w-full">
        <StatCard>
          <p className="font-marquee text-6xl md:text-7xl font-semibold text-projector">
            {person.count}
          </p>
          <p className="text-base text-white/90 mt-1">
            {t("person.moviesTogether", { count: person.count })}
          </p>
          {person.justUsCount > 0 && (
            <p className="text-sm text-mist mt-1 text-center">
              {t("person.together.justUs", { count: person.justUsCount })}
            </p>
          )}
        </StatCard>
        <StatCard secondary className="gap-1">
          <p className="font-marquee text-4xl md:text-5xl font-semibold text-white">
            {percent(person.sharePercent)}
          </p>
          <p className="text-sm text-mist">
            {t("person.together.shareOfYear")}
          </p>
          {person.runtimeKnownFor > 0 && (
            <p className="text-sm text-white/80 mt-2">
              {t("person.together.timeWatched", {
                time: hoursMinutes(person.hours, person.minutes),
              })}
            </p>
          )}
          {rank && (
            <p className="font-marquee uppercase tracking-[0.1em] text-xs text-marquee text-center mt-1">
              {rank}
            </p>
          )}
        </StatCard>
      </div>

      {/* The numbers stay put; only the posters scroll when there are many. */}
      <ScrollableFade className="w-full mt-2 max-h-[44vh] max-sm:max-h-none max-sm:flex-1 max-sm:min-h-0">
        <CenteredPosters
          movies={posters}
          itemClassName="w-[calc((100%_-_1.5rem)/4)] sm:w-[calc((100%_-_3.5rem)/8)] md:w-[calc((100%_-_4.5rem)/10)]"
        />
      </ScrollableFade>
    </Slide>
  );
};

export default TogetherSlide;
