import type { ReactNode } from "react";
import GalaSlide, { GalaAside, GalaLabel, GalaTitle } from "../../gala/GalaSlide";
import GalaPoster from "../../gala/GalaPoster";
import tmdbPeople from "../../../data/2026/tmdb-people.json";
import { t } from "../../../i18n";
import { displayName } from "../format";
import { ballotOf, JERRY, posterFor, type PollSlideProps } from "./types";
import type { Ballot, TmdbLookup } from "../../../types";

const actorPhotos = tmdbPeople as Record<string, string | null | undefined>;

/** Two Best Picture posters rising out of one gold envelope. */
const Envelope = ({
  left,
  right,
  tmdb,
}: {
  left: string;
  right: string;
  tmdb: TmdbLookup;
}) => (
  <div className="relative w-full aspect-[322/246] shrink-0">
    <svg viewBox="0 0 322 150" className="absolute inset-x-0 bottom-0 w-full" aria-hidden="true">
      <path d="M1 64L161 1L321 64V149H1Z" className="fill-bronze stroke-leaf" />
    </svg>
    <GalaPoster movie={posterFor(left, tmdb)} className="absolute! left-[3%] top-0 w-[41%]" />
    <GalaPoster movie={posterFor(right, tmdb)} className="absolute! right-[3%] top-0 w-[41%]" />
    <svg viewBox="0 0 322 86" className="absolute inset-x-0 bottom-0 w-full" aria-hidden="true">
      <path d="M0 0L161 40L322 0V86H0Z" className="fill-leaf" />
      <path d="M0 0L161 40L322 0" fill="none" strokeWidth="2" className="stroke-champagne" />
    </svg>
    <p className="absolute inset-x-0 bottom-3 text-center text-[13px] leading-none font-bold uppercase tracking-[0.22em] text-ink">
      {t("poll.bestPicture")}
    </p>
  </div>
);

const Category = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="w-full border-t border-leaf/35 pt-3.5 pb-3">
    <GalaLabel className="text-center">{label}</GalaLabel>
    <div className="mt-2.5 grid grid-cols-2 gap-[18px]">{children}</div>
  </div>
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
      {detail && <p className="mt-1 text-xs leading-tight text-sand">{detail}</p>}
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
            <span className="font-limelight text-2xl leading-none text-champagne" aria-hidden="true">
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
      image={<GalaPoster movie={posterFor(title, tmdb)} small className="w-12" />}
    />
  ) : (
    <Pick />
  );

/** The viewer's winners next to Jerry's, category by category. */
const AwardsSlide = ({ ballots, viewer, tmdb }: PollSlideProps) => {
  const theirs = ballotOf(ballots, viewer);
  const jerrys = ballotOf(ballots, JERRY);
  if (!theirs?.bestPicture || !jerrys?.bestPicture) return null;

  return (
    <GalaSlide className="max-w-[420px] md:max-w-[860px]">
      <GalaTitle className="text-[32px] md:text-[40px]">{t("poll.awards.title")}</GalaTitle>
      <GalaAside className="mt-2">{t("poll.awards.subtitle")}</GalaAside>

      <div className="w-full mt-4 md:mt-10 flex flex-col md:flex-row md:items-center gap-5 md:gap-14">
        <div className="w-full flex-1">
          <div className="grid grid-cols-2 gap-[18px] mb-3 font-limelight text-[22px] leading-none text-champagne text-center">
            <p>{displayName(viewer)}</p>
            <p>{displayName(JERRY)}</p>
          </div>
          <Envelope left={theirs.bestPicture} right={jerrys.bestPicture} tmdb={tmdb} />
        </div>

        <div className="w-full flex-1">
          {(theirs.bestPerformance || jerrys.bestPerformance) && (
            <Category label={t("poll.bestPerformance")}>
              <PerformancePick ballot={theirs} />
              <PerformancePick ballot={jerrys} />
            </Category>
          )}
          {(theirs.bestOlderFilm || jerrys.bestOlderFilm) && (
            <Category label={t("poll.bestOlderFilm")}>
              <FilmPick title={theirs.bestOlderFilm} tmdb={tmdb} />
              <FilmPick title={jerrys.bestOlderFilm} tmdb={tmdb} />
            </Category>
          )}
        </div>
      </div>
    </GalaSlide>
  );
};

export default AwardsSlide;
