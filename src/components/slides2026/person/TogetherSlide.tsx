import Slide, { SlideTitle, SlideEyebrow } from "../../Slide";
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

const Tile = ({ value, label }: { value: string; label: string }) => (
  <div className="flex-1 border border-white/12 bg-white/5 px-4 py-3 text-center max-sm:px-2">
    <p className="font-marquee text-4xl md:text-5xl font-semibold text-projector leading-none whitespace-nowrap max-sm:text-[1.65rem]">
      {value}
    </p>
    <p className="text-xs text-mist mt-2">{label}</p>
  </div>
);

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

      <div className="flex flex-col items-center gap-4 w-full">
        {rank && (
          <p className="font-marquee uppercase tracking-[0.1em] text-sm text-marquee text-center">
            {rank}
          </p>
        )}

        <div className="flex gap-2 w-full max-sm:grid max-sm:grid-cols-3">
          <Tile
            value={String(person.count)}
            label={t("person.moviesTogether", { count: person.count })}
          />
          {person.runtimeKnownFor > 0 && (
            <Tile
              value={hoursMinutes(person.hours, person.minutes)}
              label={t("person.inTheDark")}
            />
          )}
          <Tile
            value={percent(person.sharePercent)}
            label={t("person.together.shareOfYear")}
          />
        </div>

        {person.justUsCount > 0 && (
          <p className="text-sm text-white/80 text-center">
            {t("person.together.justUs", { count: person.justUsCount })}
          </p>
        )}
      </div>

      {/* The numbers stay put; only the posters scroll when there are many. */}
      <ScrollableFade className="w-full mt-4 max-h-[52vh] max-sm:max-h-none max-sm:flex-1 max-sm:min-h-0">
        <CenteredPosters
          movies={posters}
          itemClassName="w-[calc((100%_-_1.5rem)/4)] sm:w-[calc((100%_-_3.5rem)/8)] md:w-[calc((100%_-_4.5rem)/10)]"
        />
      </ScrollableFade>
    </Slide>
  );
};

export default TogetherSlide;
