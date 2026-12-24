import type { ReactNode } from "react";
import { motion } from "framer-motion";
import GalaSlide, {
  GalaAside,
  GalaLabel,
  GalaTitle,
} from "../../gala/GalaSlide";
import GalaPoster from "../../gala/GalaPoster";
import tmdbPeople from "../../../data/2026/tmdb-people.json";
import { t } from "../../../i18n";
import { displayName } from "../format";
import useReveal from "../useReveal";
import { ballotOf, JERRY, posterFor, type PollSlideProps } from "./types";
import type { Ballot, TmdbLookup } from "../../../types";

const actorPhotos = tmdbPeople as Record<string, string | null | undefined>;

/** When each part of the reveal starts, in seconds. */
const OPEN_AT = 0.6;
const THEIRS_AT = 1;
const JERRYS_AT = 1.7;
const CATEGORIES_AT = 2.6;
const CATEGORY_STAGGER = 0.3;
/** Half of the flap's turn: folded front to edge-on, then edge-on to open. */
const HALF_TURN = 0.2;

/** A poster that starts inside the envelope and slides up out of it. */
const RisingPoster = ({
  title,
  tmdb,
  run,
  delay,
  className,
}: {
  title: string;
  tmdb: TmdbLookup;
  run: boolean;
  delay: number;
  className: string;
}) => (
  <motion.div
    className={`absolute top-0 w-[41%] ${className}`}
    initial={false}
    animate={{ y: run ? "0%" : "100%" }}
    transition={{ duration: 0.8, delay, ease: [0.2, 0.8, 0.3, 1] }}
  >
    <GalaPoster movie={posterFor(title, tmdb)} className="w-full" />
  </motion.div>
);

/** A closed gold envelope that opens to let the Best Picture posters out. */
const Envelope = ({
  theirs,
  jerrys,
  tmdb,
  run,
}: {
  /** The viewer's pick; without one, Jerry's rises alone in the middle. */
  theirs?: string;
  jerrys: string;
  tmdb: TmdbLookup;
  run: boolean;
}) => (
  <div className="relative w-full aspect-[322/246] shrink-0">
    <svg
      viewBox="0 0 322 150"
      className="absolute inset-x-0 bottom-0 w-full"
      aria-hidden="true"
    >
      <path d="M1 64V149H321V64" className="fill-bronze stroke-leaf" />
      {/* The flap once it's open, standing up behind the posters. */}
      <motion.path
        d="M1 64L161 1L321 64"
        className="fill-bronze stroke-leaf"
        style={{ originX: 0.5, originY: 1 }}
        initial={false}
        animate={{ scaleY: run ? 1 : 0 }}
        transition={{
          duration: HALF_TURN,
          delay: OPEN_AT + HALF_TURN,
          ease: "easeOut",
        }}
      />
    </svg>
    {/* Clipped at the envelope's bottom edge, so posters can hide inside it. */}
    <div className="absolute inset-0 overflow-hidden">
      {theirs && (
        <RisingPoster
          title={theirs}
          tmdb={tmdb}
          run={run}
          delay={THEIRS_AT}
          className="left-[3%]"
        />
      )}
      <RisingPoster
        title={jerrys}
        tmdb={tmdb}
        run={run}
        delay={theirs ? JERRYS_AT : THEIRS_AT}
        className={theirs ? "right-[3%]" : "left-[29.5%]"}
      />
    </div>
    <svg
      viewBox="0 0 322 86"
      className="absolute inset-x-0 bottom-0 w-full"
      aria-hidden="true"
    >
      <path d="M0 0L161 40L322 0V86H0Z" className="fill-leaf" />
      <path
        d="M0 0L161 40L322 0"
        fill="none"
        strokeWidth="2"
        className="stroke-champagne"
      />
      {/* The flap while it's still folded down over the front. */}
      <motion.path
        d="M0 0L161 50L322 0Z"
        strokeWidth="2"
        className="fill-leaf stroke-champagne"
        style={{ originX: 0.5, originY: 0 }}
        initial={false}
        animate={{ scaleY: run ? 0 : 1, opacity: run ? 0 : 1 }}
        transition={{
          duration: HALF_TURN,
          delay: OPEN_AT,
          ease: "easeIn",
          opacity: { duration: 0, delay: OPEN_AT + HALF_TURN },
        }}
      />
    </svg>
    <p className="absolute inset-x-0 bottom-3 text-center text-[13px] leading-none font-bold uppercase tracking-[0.22em] text-ink">
      {t("poll.bestPicture")}
    </p>
  </div>
);

const Category = ({
  label,
  run,
  order,
  children,
}: {
  label: string;
  run: boolean;
  /** Its place among the categories, for the stagger. */
  order: number;
  children: ReactNode;
}) => (
  <motion.div
    className="w-full border-t border-leaf/35 pt-3.5 pb-3"
    initial={false}
    animate={{ opacity: run ? 1 : 0 }}
    transition={{
      duration: 0.5,
      delay: CATEGORIES_AT + order * CATEGORY_STAGGER,
    }}
  >
    <GalaLabel className="text-center">{label}</GalaLabel>
    <div className="mt-2.5 grid grid-flow-col auto-cols-fr gap-[18px]">
      {children}
    </div>
  </motion.div>
);

const Pick = ({
  image,
  title,
  detail,
}: {
  image?: ReactNode;
  title?: string;
  detail?: string;
}) => (
  <div className="flex flex-col items-center justify-center gap-2 text-center">
    {image}
    <div>
      <p className="font-limelight text-lg leading-[1.1]">
        {title ?? t("poll.noAnswer")}
      </p>
      {detail && (
        <p className="mt-1 text-xs leading-tight text-sand">{detail}</p>
      )}
    </div>
  </div>
);

const PerformancePick = ({ ballot }: { ballot: Ballot }) => {
  const pick = ballot.bestPerformance;
  if (!pick) return <Pick />;
  const photo = actorPhotos[pick.actor];
  return (
    <Pick
      title={pick.actor}
      detail={pick.film}
      image={
        <div className="w-14 h-14 rounded-full border-2 border-leaf bg-[#211c13] overflow-hidden flex items-center justify-center">
          {photo ? (
            <img
              src={`https://image.tmdb.org/t/p/w185${photo}`}
              alt=""
              draggable={false}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <span
              className="font-limelight text-2xl leading-none text-champagne"
              aria-hidden="true"
            >
              {pick.actor.charAt(0)}
            </span>
          )}
        </div>
      }
    />
  );
};

const FilmPick = ({ title, tmdb }: { title?: string; tmdb: TmdbLookup }) =>
  title ? (
    <Pick
      title={title}
      image={
        <GalaPoster movie={posterFor(title, tmdb)} small className="w-12" />
      }
    />
  ) : (
    <Pick />
  );

/**
 * The viewer's winners next to Jerry's, category by category, or only Jerry's
 * if the viewer didn't vote. Plays once: the envelope opens, their Best Picture
 * rises out, then Jerry's, then the rest.
 */
const AwardsSlide = ({ ballots, viewer, tmdb }: PollSlideProps) => {
  const { ref, run } = useReveal();
  const ballot = ballotOf(ballots, viewer);
  const theirs = ballot?.bestPicture ? ballot : undefined;
  const jerrys = ballotOf(ballots, JERRY);
  if (!jerrys?.bestPicture) return null;

  return (
    <div ref={ref} className="w-full h-full">
      <GalaSlide
        className="max-w-[420px] md:max-w-[860px]"
        header={
          <>
            <GalaTitle className="text-[32px] md:text-[40px]">
              {t("poll.awards.title")}
            </GalaTitle>
            <GalaAside className="mt-2">
              {t(theirs ? "poll.awards.subtitle" : "poll.awards.subtitleSolo")}
            </GalaAside>
          </>
        }
      >
        <div className="w-full mt-4 md:mt-10 flex flex-col md:flex-row md:items-center gap-5 md:gap-14">
          <div className="w-full flex-1">
            {theirs && (
              <div className="grid grid-cols-2 gap-[18px] mb-3 font-limelight text-[22px] leading-none text-champagne text-center">
                <p>{displayName(viewer)}</p>
                <p>{displayName(JERRY)}</p>
              </div>
            )}
            <Envelope
              theirs={theirs?.bestPicture}
              jerrys={jerrys.bestPicture}
              tmdb={tmdb}
              run={run}
            />
          </div>

          <div className="w-full flex-1">
            {(theirs?.bestPerformance || jerrys.bestPerformance) && (
              <Category label={t("poll.bestPerformance")} run={run} order={0}>
                {theirs && <PerformancePick ballot={theirs} />}
                <PerformancePick ballot={jerrys} />
              </Category>
            )}
            {(theirs?.bestOlderFilm || jerrys.bestOlderFilm) && (
              <Category label={t("poll.bestOlderFilm")} run={run} order={1}>
                {theirs && (
                  <FilmPick title={theirs.bestOlderFilm} tmdb={tmdb} />
                )}
                <FilmPick title={jerrys.bestOlderFilm} tmdb={tmdb} />
              </Category>
            )}
          </div>
        </div>
      </GalaSlide>
    </div>
  );
};

export default AwardsSlide;
