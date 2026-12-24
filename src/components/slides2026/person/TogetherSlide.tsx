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
import CountUp from "../CountUp";
import PosterWall from "../PosterWall";
import clapperboard from "../../../assets/clapperboard.webp";
import laurelWreath from "../../../assets/laurel-wreath.webp";
import { t } from "../../../i18n";
import Trans from "../../../i18n/Trans";
import {
  displayName,
  hm,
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
  <div className="flex flex-col items-center gap-2">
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

/** Seconds before the first stat appears, then between one and the next. */
const STAT_DELAY = 0.4;
const STAT_STAGGER = 0.2;

interface TogetherNumbersProps {
  person: PersonStats2026;
  /** How many people Jerry watched with, so the last place on the list. */
  peopleCount: number;
  /** Fades the stats in one after another, each counting to its value. */
  run: boolean;
}

/** The movies we saw together: a clapperboard, a laurel wreath and two stats. */
const TogetherNumbers = ({
  person,
  peopleCount,
  run,
}: TogetherNumbersProps) => {
  const delayOf = (order: number) => STAT_DELAY + order * STAT_STAGGER;
  const fadeIn = (order: number) => ({
    initial: false,
    animate: { opacity: run ? 1 : 0 },
    transition: { duration: 0.5, delay: run ? delayOf(order) : 0 },
  });

  return (
    <div className="pb-3.5 md:pb-6">
      <div className="w-full flex flex-col md:flex-row items-center md:justify-center gap-3.5 md:gap-14">
        <div className="flex justify-center gap-6 w-full md:w-[380px]">
          <motion.div className="flex-1 max-w-[180px]" {...fadeIn(0)}>
            <Emblem
              image={clapperboard}
              imageClassName="w-[172px] h-[172px]"
              valueClassName="top-[63%] text-[42px]"
              value={<CountUp to={person.count} run={run} delay={delayOf(0)} />}
              label={t("person.moviesTogether", { count: person.count })}
            />
          </motion.div>
          {person.rank <= RANK_LINE_MAX && (
            <motion.div className="flex-1 max-w-[180px]" {...fadeIn(1)}>
              <Emblem
                image={laurelWreath}
                imageClassName="w-[166px] h-[166px]"
                valueClassName="top-[48.5%] text-[42px]"
                value={
                  <CountUp
                    // Down from last place, since a lower rank is better.
                    from={peopleCount}
                    to={person.rank}
                    run={run}
                    delay={delayOf(1)}
                    format={(rank) =>
                      t("person.together.rankNumber", { rank })
                    }
                  />
                }
                label={rankLabel(person)}
              />
            </motion.div>
          )}
        </div>

        <div className="flex md:flex-col w-full md:w-[240px] border-y border-leaf/45 max-md:divide-x md:divide-y divide-leaf/25">
          <motion.div className="flex-1" {...fadeIn(2)}>
            <GalaStat
              value={
                <CountUp
                  to={person.sharePercent}
                  run={run}
                  delay={delayOf(2)}
                  format={percent}
                />
              }
              label={t("person.together.shareOfYear")}
            />
          </motion.div>
          {person.runtimeKnownFor > 0 && (
            <motion.div className="flex-1" {...fadeIn(3)}>
              <GalaStat
                value={
                  <CountUp
                    to={person.hours * 60 + person.minutes}
                    run={run}
                    delay={delayOf(3)}
                    format={hm}
                  />
                }
                label={t("person.together.timeWatched")}
              />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * The slide plays itself once, the first time it's on screen:
 * - all: "Jerry watched N movies this year", over every poster
 * - fading: "and you were there for Y", as the other posters go one at a time
 * - shared: the posters that are left close ranks
 * - together: the sentence gives way to the numbers for those Y movies, which
 *   count to their values
 * - settled: nothing moves any more
 */
const STAGES = ["all", "fading", "shared", "together", "settled"] as const;

/** Seconds between posters fading: brisk enough that a long list takes ~3s. */
const fadeStepFor = (leaving: number): number =>
  Math.min(0.12, 2.8 / Math.max(1, leaving));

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
  const fadingMs = Math.round(leaving * fadeStep * 1000) + 400;

  useEffect(() => {
    // How long each stage lasts before the next, in ms.
    const duration = [1500, fadingMs, 1900, 1200][stage];
    if (!inView || duration === undefined) return;
    const timer = setTimeout(() => setStage(stage + 1), duration);
    return () => clearTimeout(timer);
  }, [inView, stage, fadingMs]);

  const highlight = { hl: <span className="text-leaf text-[1.35em]" /> };
  const swap = {
    height: { duration: reducedMotion ? 0 : 0.9, ease: "easeInOut" },
    opacity: { duration: 0.4 },
  } as const;
  /** Opens up once the numbers take over from the sentence. */
  const expand = {
    className: "w-full shrink-0 overflow-hidden",
    "aria-hidden": !reached("together"),
    initial: false,
    animate: reached("together")
      ? { height: "auto", opacity: 1 }
      : { height: 0, opacity: 0 },
    transition: { ...swap, opacity: { duration: 0.5, delay: 0.4 } },
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={ref} className="w-full h-full">
        <GalaSlide
          fill
          className="max-w-[860px]"
          header={
            <>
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
              <motion.div {...expand}>
                <GalaTitle className="pb-3.5 md:pb-6">
                  {t("person.together.title", { count: person.count })}
                </GalaTitle>
              </motion.div>
            </>
          }
        >
          <motion.div {...expand}>
            <TogetherNumbers
              person={person}
              peopleCount={stats.people.length}
              run={reached("together")}
            />
          </motion.div>

          {/* Fitted to the screen at first; then it scrolls with the numbers. */}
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
