import GalaSlide, { GalaAside, GalaLabel, GalaTitle } from "../../gala/GalaSlide";
import GalaPoster from "../../gala/GalaPoster";
import { t } from "../../../i18n";
import { displayName } from "../format";
import { friendBallots, posterFor, type PollSlideProps } from "./types";

/**
 * What everyone told Jerry to watch next, on a theater marquee. The viewer's
 * own recommendation gets the poster; the rest are listed below it.
 */
const RecommendationsSlide = ({ ballots, viewer, tmdb }: PollSlideProps) => {
  const picks = friendBallots(ballots).flatMap(({ voter, recommendation }) =>
    recommendation ? [{ voter, title: recommendation }] : []
  );
  const yours = picks.find((pick) => pick.voter === viewer);
  const others = picks.filter((pick) => pick !== yours);

  return (
    <GalaSlide
      className="max-w-[480px] gap-6"
      header={
        <div className="relative w-full px-5 pt-6 pb-5 bg-panel border border-leaf text-center">
          {/* Marquee bulbs. */}
          <div
            className="absolute inset-0 border-[7px] border-dotted border-champagne pointer-events-none"
            aria-hidden="true"
          />
          <GalaTitle className="text-[35px] leading-[1.02]!">
            {t("poll.recommendations.title")}
          </GalaTitle>
          <GalaAside className="mt-2">{t("poll.recommendations.subtitle")}</GalaAside>
        </div>
      }
    >
      {yours && (
        <div className="flex flex-col items-center gap-4">
          <GalaPoster movie={posterFor(yours.title, tmdb)} className="w-[172px]" />
          <GalaLabel>{t("poll.recommendations.byYou")}</GalaLabel>
        </div>
      )}

      {others.length > 0 && (
        <div className="w-full border-t border-leaf/45">
          {others.map(({ voter, title }) => (
            <div
              key={voter}
              className="flex items-baseline justify-between gap-3.5 px-1 py-3 border-b border-leaf/25"
            >
              <span className="font-limelight text-lg leading-[1.15]">{title}</span>
              <span className="shrink-0 text-[13px] text-leaf">
                {t("poll.recommendations.from", { name: displayName(voter) })}
              </span>
            </div>
          ))}
        </div>
      )}
    </GalaSlide>
  );
};

export default RecommendationsSlide;
