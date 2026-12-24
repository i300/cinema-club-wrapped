import type { ReactNode } from "react";
import GalaSlide, { GalaStat, GalaTitle } from "../../gala/GalaSlide";
import GalaPoster from "../../gala/GalaPoster";
import ScrollableFade from "../../ScrollableFade/ScrollableFade";
import clapperboard from "../../../assets/clapperboard.webp";
import laurelWreath from "../../../assets/laurel-wreath.webp";
import { t } from "../../../i18n";
import {
  displayName,
  hoursMinutes,
  nameList,
  percent,
  uniquePosters,
} from "../format";
import type { PersonStats2026 } from "../../../types";
import type { PersonSlideProps } from "./types";

/** Only worth bragging about near the top of the list. */
const RANK_LINE_MAX = 5;

const rankLabel = (person: PersonStats2026): string => {
  if (person.tiedWith.length > 0) {
    return t("person.together.rankTied", {
      names: nameList(person.tiedWith.map(displayName)),
    });
  }
  return person.rank === 1
    ? t("person.together.rankFirst")
    : t("person.together.rank");
};

interface EmblemProps {
  image: string;
  /** Classes sizing the drawing. */
  imageClassName: string;
  /** Classes placing the value over the drawing's blank area. */
  valueClassName: string;
  value: ReactNode;
  label: string;
}

/** A gold drawing with a number set into it, and a caption. */
const Emblem = ({
  image,
  imageClassName,
  valueClassName,
  value,
  label,
}: EmblemProps) => (
  <div className="flex flex-col items-center gap-2 flex-1 max-w-[180px]">
    <div className="relative w-full h-[180px] flex items-center justify-center">
      <img
        src={image}
        alt=""
        draggable={false}
        className={`max-w-none pointer-events-none ${imageClassName}`}
      />
      <span
        className={`absolute inset-x-0 -translate-y-1/2 text-center gala-numeral leading-none text-champagne ${valueClassName}`}
      >
        {value}
      </span>
    </div>
    <span className="text-[11px] uppercase tracking-[0.12em] text-sand text-center">
      {label}
    </span>
  </div>
);

/**
 * How many movies we saw together on a clapperboard, the viewer's rank in a
 * laurel wreath, then every film.
 */
const TogetherSlide = ({ person }: PersonSlideProps) => (
  <GalaSlide fill className="max-w-[860px] gap-3.5 md:gap-6">
    <GalaTitle>{t("person.together.title", { count: person.count })}</GalaTitle>

    <div className="w-full flex flex-col md:flex-row items-center md:justify-center gap-3.5 md:gap-14">
      <div className="flex justify-center gap-6 w-full md:w-[380px]">
        <Emblem
          image={clapperboard}
          imageClassName="w-[172px] h-[172px]"
          valueClassName="top-[63%] text-[42px]"
          value={person.count}
          label={t("person.moviesTogether", { count: person.count })}
        />
        {person.rank <= RANK_LINE_MAX && (
          <Emblem
            image={laurelWreath}
            imageClassName="w-[166px] h-[166px]"
            valueClassName="top-[48.5%] text-[42px]"
            value={t("person.together.rankNumber", { rank: person.rank })}
            label={rankLabel(person)}
          />
        )}
      </div>

      <div className="flex md:flex-col w-full md:w-[240px] border-y border-leaf/45 max-md:divide-x md:divide-y divide-leaf/25">
        <GalaStat
          className="flex-1"
          value={percent(person.sharePercent)}
          label={t("person.together.shareOfYear")}
        />
        {person.runtimeKnownFor > 0 && (
          <GalaStat
            className="flex-1"
            value={hoursMinutes(person.hours, person.minutes)}
            label={t("person.together.timeWatched")}
          />
        )}
      </div>
    </div>

    {/* The numbers stay put; only the posters scroll when there are many. */}
    <ScrollableFade className="w-full flex-1 min-h-0" fadeDistance={28}>
      <div className="grid grid-cols-3 md:grid-cols-7 gap-2.5">
        {uniquePosters(person.watches).map((movie) => (
          <GalaPoster key={movie.title} movie={movie} />
        ))}
      </div>
    </ScrollableFade>
  </GalaSlide>
);

export default TogetherSlide;
