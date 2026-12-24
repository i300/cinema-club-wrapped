import clsx from "clsx";
import GalaSlide, { GalaAside, GalaTitle } from "../../gala/GalaSlide";
import GalaPoster from "../../gala/GalaPoster";
import { t } from "../../../i18n";
import { displayName } from "../format";
import { friendBallots, posterFor, type PollSlideProps } from "./types";

/** Posters this many or fewer get the big two-per-row layout on phones. */
const TWO_PER_ROW_MAX = 4;

/** Everyone's Best Picture side by side, with the viewer's tagged. */
const BestPictureSlide = ({ ballots, viewer, tmdb }: PollSlideProps) => {
  const entries = friendBallots(ballots).flatMap(({ voter, bestPicture }) =>
    bestPicture ? [{ voter, title: bestPicture }] : []
  );

  return (
    <GalaSlide
      className="max-w-[860px]"
      header={
        <>
          <GalaTitle className="text-[32px] max-w-[260px] md:max-w-none">
            {t("poll.bestPictureRace.title")}
          </GalaTitle>
          <GalaAside className="mt-2">{t("poll.bestPictureRace.subtitle")}</GalaAside>
        </>
      }
    >
      {/* Wrapping rather than a grid, so a short last row stays centered. */}
      <div className="w-full flex flex-wrap justify-center gap-x-[18px] gap-y-5 mt-6 md:mt-10">
        {entries.map(({ voter, title }) => {
          const yours = voter === viewer;
          return (
            <div
              key={voter}
              className={clsx(
                "flex flex-col items-center gap-2.5 md:w-[calc((100%_-_54px)/4)]",
                entries.length <= TWO_PER_ROW_MAX
                  ? "w-[calc((100%_-_18px)/2)]"
                  : "w-[calc((100%_-_36px)/3)]"
              )}
            >
              <GalaPoster
                movie={posterFor(title, tmdb)}
                className={clsx("w-full", yours && "border-champagne!")}
              />
              <span
                className={clsx(
                  "gala-tag px-3.5 pt-1.5 pb-1 text-xs font-bold uppercase tracking-[0.16em] whitespace-nowrap",
                  yours ? "bg-leaf text-ink" : "text-leaf"
                )}
              >
                {yours ? t("poll.bestPictureRace.yourPick") : displayName(voter)}
              </span>
            </div>
          );
        })}
      </div>
    </GalaSlide>
  );
};

export default BestPictureSlide;
