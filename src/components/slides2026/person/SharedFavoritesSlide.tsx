import { useEffect, useRef } from "react";
import clsx from "clsx";
import { animate, motion, useReducedMotion } from "framer-motion";
import GalaSlide, { GalaLabel, GalaTitle } from "../../gala/GalaSlide";
import GalaPoster from "../../gala/GalaPoster";
import { t } from "../../../i18n";
import { posterOf, shortDate } from "../format";
import useReveal from "../useReveal";
import type { PersonSlideProps } from "./types";

/** Seconds before the countdown starts. */
const START = 0.4;
/** Seconds between ranks, capped so a longer list doesn't take longer. */
const STEP = 0.14;
const MAX_COUNTDOWN = 1.9;
/** Opacity of a favorite this person wasn't there for. */
const DIM = 0.45;

interface SharedFavoritesSlideProps extends PersonSlideProps {
  /** The awards slide comes next, so point to it for the name of #1. */
  revealNext: boolean;
}

/**
 * All of Jerry's ranked favorites, in order. #1 is announced but not named, its
 * poster blurred: the awards slide that follows reveals it.
 * The ones this person was there for are lit up with the date they saw it
 * together; the rest are dimmed.
 *
 * Plays once as a countdown: ranks appear from last to second, the shared ones
 * lighting up as they land, then the winner is announced. If the list is too
 * tall for the screen, it scrolls up from the bottom alongside.
 */
const SharedFavoritesSlide = ({
  person,
  stats,
  revealNext,
}: SharedFavoritesSlideProps) => {
  const { ref, run } = useReveal();
  const scrollRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // A rewatch may have been seen together more than once; this is the first.
  const dateTogether = (title: string): string | null => {
    const watch = person.watches.find((w) => w.title === title);
    return watch ? shortDate(watch.date) : null;
  };

  const winner = stats.favorites.find((w) => w.favoriteRank === 1);
  const winnerDate = winner ? dateTogether(winner.title) : null;

  const others = stats.favorites.filter((watch) => watch !== winner);
  const step = Math.min(STEP, MAX_COUNTDOWN / Math.max(1, others.length));
  const announceAt = START + others.length * step + 0.5;
  const fadeIn = (delay: number) => ({
    initial: false,
    animate: { opacity: run ? 1 : 0 },
    transition: { duration: 0.4, delay },
  });
  const winnerAt = announceAt + 0.7;

  // Follow the countdown up the list, unless the viewer takes over.
  useEffect(() => {
    const element = scrollRef.current;
    if (!run || reducedMotion || !element) return;
    const overflow = element.scrollHeight - element.clientHeight;
    if (overflow <= 0) return;

    element.scrollTop = overflow;
    const controls = animate(overflow, 0, {
      delay: START,
      duration: announceAt - START,
      ease: "easeInOut",
      onUpdate: (top) => {
        element.scrollTop = top;
      },
    });
    const stop = () => controls.stop();
    element.addEventListener("pointerdown", stop);
    element.addEventListener("wheel", stop, { passive: true });
    return () => {
      stop();
      element.removeEventListener("pointerdown", stop);
      element.removeEventListener("wheel", stop);
    };
  }, [run, reducedMotion, announceAt]);

  return (
    <div ref={ref} className="w-full h-full">
      <GalaSlide
        className="max-w-[680px] gap-3.5"
        scrollRef={scrollRef}
        header={
          <GalaTitle className="text-[27px] md:text-[32px] md:whitespace-nowrap">
            {t("person.sharedFavorites.title", {
              shared: person.sharedFavorites.length,
              total: stats.favorites.length,
            })}
          </GalaTitle>
        }
      >
        {winner && (
          <motion.div
            {...fadeIn(announceAt)}
            className="self-stretch m-1 border border-leaf outline-1 outline-offset-3 outline-leaf/30 bg-panel"
          >
            <div className="px-3.5 py-3 flex items-center gap-3.5">
              <span className="w-[34px] gala-numeral text-[44px] leading-none text-leaf text-center">
                1
              </span>
              <motion.div
                className="relative shrink-0"
                initial={false}
                animate={
                  run ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.7 }
                }
                transition={{ duration: 0.5, delay: winnerAt, ease: "easeOut" }}
              >
                {/* No title either, since it would end up in the alt text. */}
                <GalaPoster
                  movie={{ ...posterOf(winner), title: "" }}
                  small
                  className="w-[54px] [&_img]:blur-[10px] [&_img]:scale-125 [&_img]:brightness-60"
                />
                <span
                  className="absolute inset-0 flex items-center justify-center font-limelight text-[40px] leading-none text-champagne"
                  aria-hidden="true"
                >
                  ?
                </span>
              </motion.div>
              <motion.div className="min-w-0" {...fadeIn(winnerAt)}>
                <GalaLabel className="tracking-[0.14em]!">
                  {t("person.sharedFavorites.mystery")}
                </GalaLabel>
                <p className="mt-0.5 font-limelight text-lg leading-tight">
                  {t("person.sharedFavorites.winnerHidden")}
                </p>
                {winnerDate && (
                  <p className="mt-0.5 text-xs text-sand">
                    {t("person.sharedFavorites.together", { date: winnerDate })}
                  </p>
                )}
              </motion.div>
            </div>
            {revealNext && (
              <motion.p
                {...fadeIn(winnerAt + 0.6)}
                className="bg-leaf px-3 pt-2 pb-1.5 text-center text-xs leading-tight font-bold uppercase tracking-[0.12em] whitespace-nowrap text-ink"
              >
                {t("person.sharedFavorites.revealNext")}
              </motion.p>
            )}
          </motion.div>
        )}

        <ol className="w-full flex flex-col">
          {others.map((watch, i) => {
            const date = dateTogether(watch.title);
            // The last rank lands first.
            const delay = START + (others.length - 1 - i) * step;
            const litOpacity = date ? [0, DIM, DIM, 1] : DIM;
            return (
              <motion.li
                key={watch.title}
                className="relative grid grid-cols-[28px_1fr_auto] items-center gap-3 px-1 py-[7px] border-b border-leaf/15"
                initial={false}
                animate={{ opacity: run ? litOpacity : 0 }}
                transition={{ duration: date ? 0.6 : 0.25, delay }}
              >
                {date && (
                  <motion.span
                    className="absolute inset-0 bg-leaf pointer-events-none"
                    aria-hidden="true"
                    initial={false}
                    animate={{ opacity: run ? [0, 0.4, 0] : 0 }}
                    transition={{ duration: 0.8, delay: delay + 0.3 }}
                  />
                )}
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
                  <motion.span
                    className="text-xs tracking-[0.04em] text-leaf"
                    {...fadeIn(delay + 0.3)}
                  >
                    {date}
                  </motion.span>
                )}
              </motion.li>
            );
          })}
        </ol>
      </GalaSlide>
    </div>
  );
};

export default SharedFavoritesSlide;
