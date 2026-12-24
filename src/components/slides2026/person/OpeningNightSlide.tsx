import type { ReactNode } from "react";
import clsx from "clsx";
import { motion } from "framer-motion";
import GalaSlide, { GalaLabel, GalaTitle } from "../../gala/GalaSlide";
import GalaPoster from "../../gala/GalaPoster";
import { t } from "../../../i18n";
import Trans from "../../../i18n/Trans";
import CountUp from "../CountUp";
import { posterOf, ratingLabel } from "../format";
import useReveal from "../useReveal";
import type {
  DecadeBucket,
  DiaryWatch,
  PersonStats2026,
  Stats2026,
} from "../../../types";
import type { PersonSlideProps } from "./types";

/** Percentage points their new-release share must stray from Jerry's. */
const VERDICT_POINTS = 5;
/** Star gap between old and new worth a line. */
const RATING_GAP_STARS = 0.3;

/** Seconds before the oldest decade's bar fills, then between decades. */
const START = 0.4;
const STEP = 0.18;

type Verdict = "premieres" | "classics" | "mix";

const percent = (n: number, of: number): number =>
  of > 0 ? Math.round((n / of) * 100) : 0;

const verdictOf = (person: PersonStats2026, stats: Stats2026): Verdict => {
  const diff =
    percent(person.newReleaseCount, person.count) -
    percent(stats.newReleaseCount, stats.totalWatches);
  const theirYear = person.averageReleaseYear ?? 0;
  const jerryYear = stats.averageReleaseYear ?? 0;
  if (diff >= VERDICT_POINTS && theirYear >= jerryYear) return "premieres";
  if (diff <= -VERDICT_POINTS && theirYear <= jerryYear) return "classics";
  return "mix";
};

const Tile = ({ value, label }: { value: ReactNode; label: string }) => (
  <div className="flex-1 border border-leaf/50 bg-panel px-1 py-3 text-center">
    <p className="gala-numeral text-[28px] leading-none text-champagne whitespace-nowrap">
      {value}
    </p>
    <p className="mt-2 text-xs text-sand">{label}</p>
  </div>
);

/** This person's watches per release decade, with the diary year's decade lit.
 * The bars fill one after another, oldest first. */
const DecadeBars = ({
  decades,
  diaryYear,
  run,
}: {
  decades: DecadeBucket[];
  diaryYear: number | null;
  run: boolean;
}) => {
  const maxCount = Math.max(1, ...decades.map((d) => d.count));
  const currentDecade =
    diaryYear === null ? null : Math.floor(diaryYear / 10) * 10;

  return (
    <div className="flex flex-col gap-[7px] w-full">
      {decades.map((d, i) => {
        const delay = START + i * STEP;
        const current = d.decade === currentDecade;
        const textColor = current ? "text-champagne" : "text-sand";
        return (
          <div
            key={d.decade}
            className="grid grid-cols-[50px_1fr_22px] items-center gap-2.5"
          >
            <span
              className={clsx(
                "text-[13px] leading-tight font-semibold tracking-[0.06em]",
                textColor,
                d.count === 0 && "opacity-45"
              )}
            >
              {d.label}
            </span>
            <div className="h-3 p-0.5 border border-leaf/25">
              {d.count > 0 && (
                <motion.div
                  className={clsx("h-full", current ? "bg-leaf" : "bg-leaf/40")}
                  initial={false}
                  animate={{
                    width: run
                      ? `${Math.max(4, (d.count / maxCount) * 100)}%`
                      : "0%",
                  }}
                  transition={{ duration: 0.7, delay, ease: "easeOut" }}
                />
              )}
            </div>
            <motion.span
              initial={false}
              animate={{ opacity: run ? (d.count === 0 ? 0.45 : 1) : 0 }}
              transition={{ duration: 0.4, delay: delay + 0.3 }}
              className={clsx(
                "font-bodoni font-bold text-sm leading-tight text-right",
                textColor
              )}
            >
              {d.count}
            </motion.span>
          </div>
        );
      })}
    </div>
  );
};

/** Oldest or newest film together: poster, title, year. */
const Bookend = ({ label, watch }: { label: string; watch: DiaryWatch }) => (
  <div className="flex-1 min-w-0 flex items-center gap-2.5">
    <GalaPoster movie={posterOf(watch)} small className="w-10" />
    <div className="min-w-0">
      <GalaLabel className="tracking-[0.1em]!">{label}</GalaLabel>
      <p className="mt-0.5 font-limelight text-[15px] leading-tight line-clamp-2">
        {watch.title}
      </p>
      <p className="text-xs text-sand">{watch.releaseYear}</p>
    </div>
  </div>
);

/** Which era Jerry rated higher, when the gap is big enough to mention. */
const RatingLine = ({ person }: { person: PersonStats2026 }) => {
  const { newAverageRating: fresh, olderAverageRating: older } = person;
  if (fresh === null || older === null) return null;
  if (Math.abs(older - fresh) < RATING_GAP_STARS) return null;
  return (
    <p className="font-bodoni text-sm leading-normal text-center">
      <Trans
        k={
          older > fresh
            ? "person.openingNight.ratingOlderWon"
            : "person.openingNight.ratingNewerWon"
        }
        vars={{ older: ratingLabel(older), fresh: ratingLabel(fresh) }}
        components={{ hl: <span className="font-bold text-leaf" /> }}
      />
    </p>
  );
};

/**
 * New releases vs. older films: what era did this person watch with Jerry?
 * Their new-release split, average year and decade chart, bookended by the
 * oldest and newest film together. The new-release count and the decade bars
 * play once, the first time the slide is on screen.
 */
const OpeningNightSlide = ({ person, stats }: PersonSlideProps) => {
  const { oldestWatch, newestWatch } = person;
  const { ref, run } = useReveal();

  return (
    <div ref={ref} className="w-full h-full">
      <GalaSlide
        className="max-w-[560px] gap-[18px] md:gap-6"
        header={
          <GalaTitle className="text-[clamp(25px,7.2vw,28px)]">
            {t(`person.openingNight.title.${verdictOf(person, stats)}`)}
          </GalaTitle>
        }
      >
        <div className="flex gap-2 w-full">
          <Tile
            value={
              <CountUp
                to={person.newReleaseCount}
                run={run}
                delay={START}
                format={(count) =>
                  t("person.openingNight.newReleasesValue", {
                    count,
                    total: person.count,
                  })
                }
              />
            }
            label={t("person.openingNight.newReleasesLabel")}
          />
          {person.averageReleaseYear !== null && (
            <Tile
              value={String(person.averageReleaseYear)}
              label={t("person.openingNight.averageYearLabel")}
            />
          )}
        </div>

        {person.decades.length > 0 && (
          <DecadeBars
            decades={person.decades}
            diaryYear={stats.diaryYear}
            run={run}
          />
        )}

        {oldestWatch && (
          <div className="flex gap-3.5 w-full border-t border-leaf/35 pt-3.5">
            <Bookend
              label={t("person.openingNight.oldestTogether")}
              watch={oldestWatch}
            />
            {newestWatch &&
              newestWatch.releaseYear !== oldestWatch.releaseYear && (
                <Bookend
                  label={t("person.openingNight.newestTogether")}
                  watch={newestWatch}
                />
              )}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <RatingLine person={person} />
          <p className="font-bodoni italic text-[13px] leading-normal text-sand text-center">
            {t("person.openingNight.wholeYear", {
              percent: percent(stats.newReleaseCount, stats.totalWatches),
              year: stats.averageReleaseYear ?? "",
            })}
          </p>
        </div>
      </GalaSlide>
    </div>
  );
};

export default OpeningNightSlide;
