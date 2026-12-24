import clsx from "clsx";
import GalaSlide, { GalaLabel, GalaTitle } from "../../gala/GalaSlide";
import GalaPoster from "../../gala/GalaPoster";
import { t } from "../../../i18n";
import { posterOf, shortDate } from "../format";
import type { PersonSlideProps } from "./types";

/**
 * All of Jerry's ranked favorites, in order, with #1 announced as the winner.
 * The ones this person was there for are lit up with the date they saw it
 * together; the rest are dimmed.
 */
const SharedFavoritesSlide = ({ person, stats }: PersonSlideProps) => {
  // A rewatch may have been seen together more than once; this is the first.
  const dateTogether = (title: string): string | null => {
    const watch = person.watches.find((w) => w.title === title);
    return watch ? shortDate(watch.date) : null;
  };

  const winner = stats.favorites.find((w) => w.favoriteRank === 1);
  const winnerDate = winner ? dateTogether(winner.title) : null;

  return (
    <GalaSlide className="max-w-[680px] gap-3.5">
      <GalaTitle className="text-[27px] md:text-[32px] md:whitespace-nowrap">
        {t("person.sharedFavorites.title", {
          shared: person.sharedFavorites.length,
          total: stats.favorites.length,
        })}
      </GalaTitle>

      {winner && (
        <div className="self-stretch m-1 px-3.5 py-3 flex items-center gap-3.5 border border-leaf outline-1 outline-offset-3 outline-leaf/30 bg-panel">
          <span className="w-[34px] gala-numeral text-[44px] leading-none text-leaf text-center">
            1
          </span>
          <GalaPoster movie={posterOf(winner)} small className="w-[46px]" />
          <div className="min-w-0">
            <GalaLabel className="tracking-[0.14em]!">
              {t("person.sharedFavorites.winner")}
            </GalaLabel>
            <p className="mt-0.5 font-limelight text-lg leading-tight">
              {winner.title}
            </p>
            {winnerDate && (
              <p className="mt-0.5 text-xs text-sand">
                {t("person.sharedFavorites.together", { date: winnerDate })}
              </p>
            )}
          </div>
        </div>
      )}

      <ol className="w-full flex flex-col">
        {stats.favorites
          .filter((watch) => watch !== winner)
          .map((watch) => {
            const date = dateTogether(watch.title);
            return (
              <li
                key={watch.title}
                className={clsx(
                  "grid grid-cols-[28px_1fr_auto] items-center gap-3 px-1 py-[7px] border-b border-leaf/15",
                  !date && "opacity-45"
                )}
              >
                <span
                  className={clsx(
                    "gala-numeral text-[17px] leading-tight text-center",
                    date ? "text-leaf" : "text-sand"
                  )}
                >
                  {watch.favoriteRank}
                </span>
                <span className="text-sm font-semibold tracking-[0.02em] truncate">
                  {watch.title}
                </span>
                {date && (
                  <span className="text-xs tracking-[0.04em] text-leaf">
                    {date}
                  </span>
                )}
              </li>
            );
          })}
      </ol>
    </GalaSlide>
  );
};

export default SharedFavoritesSlide;
