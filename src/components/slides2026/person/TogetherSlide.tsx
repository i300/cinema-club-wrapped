import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useInView,
  useReducedMotion,
} from "framer-motion";
import GalaSlide, { GalaStat, GalaTitle } from "../../gala/GalaSlide";
import PosterWall from "../PosterWall";
import clapperboard from "../../../assets/clapperboard.webp";
import laurelWreath from "../../../assets/laurel-wreath.webp";
import { t } from "../../../i18n";
import Trans from "../../../i18n/Trans";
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

/** The movies we saw together: a clapperboard, a laurel wreath and two stats. */
const TogetherNumbers = ({ person }: { person: PersonStats2026 }) => (
  <div className="flex flex-col items-center gap-3.5 md:gap-6 pb-3.5 md:pb-6">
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
  </div>
);

/**
 * The slide plays itself once, the first time it's on screen:
 * - all: "Jerry watched N movies this year", over every poster
 * - fading: "and you were there for Y", as the other posters go one at a time
 * - shared: the posters that are left close ranks
 * - together: the sentence gives way to the numbers for those Y movies
 * - settled: nothing moves any more
 */
const STAGES = ["all", "fading", "shared", "together", "settled"] as const;

/** Seconds between posters fading: brisk enough that a long list takes ~4s. */
const fadeStepFor = (leaving: number): number =>
  Math.min(0.15, 4 / Math.max(1, leaving));

const TogetherSlide = ({ person, stats }: PersonSlideProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState(0);
  const reached = (name: (typeof STAGES)[number]) =>
    stage >= STAGES.indexOf(name);

  const movies = uniquePosters(stats.watches);
  const kept = new Set(person.watches.map((w) => w.title));
  const leaving = movies.filter((m) => !kept.has(m.title ?? "")).length;
  const fadeStep = fadeStepFor(leaving);
  const fadingMs = Math.round(leaving * fadeStep * 1000) + 600;

  useEffect(() => {
    // How long each stage lasts before the next, in ms.
    const duration = [1800, fadingMs, 2400, 1200][stage];
    if (!inView || duration === undefined) return;
    const timer = setTimeout(() => setStage(stage + 1), duration);
    return () => clearTimeout(timer);
  }, [inView, stage, fadingMs]);

  const highlight = { hl: <span className="text-leaf text-[1.35em]" /> };
  const swap = {
    height: { duration: reducedMotion ? 0 : 0.9, ease: "easeInOut" },
    opacity: { duration: 0.4 },
  } as const;

  return (
    <MotionConfig reducedMotion="user">
      <div ref={ref} className="w-full h-full">
        <GalaSlide fill className="max-w-[860px]">
          <AnimatePresence initial={false}>
            {!reached("together") && (
              <motion.div
                key="sentence"
                className="w-full shrink-0 overflow-hidden"
                exit={{ height: 0, opacity: 0 }}
                transition={swap}
              >
                <GalaTitle className="pb-5 md:pb-8">
                  <span className="block">
                    <Trans
                      k="person.together.introAll"
                      vars={{ count: stats.totalWatches }}
                      components={highlight}
                    />
                  </span>
                  <motion.span
                    className="block"
                    initial={false}
                    animate={{ opacity: reached("fading") ? 1 : 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Trans
                      k="person.together.introShared"
                      vars={{ count: person.count }}
                      components={highlight}
                    />
                  </motion.span>
                </GalaTitle>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            className="w-full shrink-0 overflow-hidden"
            aria-hidden={!reached("together")}
            initial={false}
            animate={
              reached("together")
                ? { height: "auto", opacity: 1 }
                : { height: 0, opacity: 0 }
            }
            transition={{ ...swap, opacity: { duration: 0.5, delay: 0.4 } }}
          >
            <TogetherNumbers person={person} />
          </motion.div>

          {/* The numbers stay put; only the posters scroll when there are many. */}
          <PosterWall
            movies={movies}
            kept={kept}
            fading={reached("fading")}
            fadeStep={fadeStep}
            narrowed={reached("shared")}
            fit={!reached("together")}
            animated={!reached("settled")}
          />
        </GalaSlide>
      </div>
    </MotionConfig>
  );
};

export default TogetherSlide;
