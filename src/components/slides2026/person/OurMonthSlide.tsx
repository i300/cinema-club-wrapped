import clsx from "clsx";
import { motion } from "framer-motion";
import GalaSlide, { GalaLabel, GalaTitle } from "../../gala/GalaSlide";
import { t } from "../../../i18n";
import { andList, dotList, monthName } from "../format";
import useReveal from "../useReveal";
import type { MonthBucket } from "../../../types";
import type { PersonSlideProps } from "./types";

/** Tallest bar, as a share of the chart; leaves room for the count above it. */
const MAX_BAR_PERCENT = 84;

/** Seconds before January's bar grows, then between one month and the next. */
const START = 0.4;
const STEP = 0.1;
const GROW_SECONDS = 0.5;

const MonthChart = ({
  months,
  peaks,
  run,
  revealAt,
}: {
  months: MonthBucket[];
  peaks: string[];
  run: boolean;
  /** Seconds until the peak months turn gold. */
  revealAt: number;
}) => {
  const max = Math.max(1, ...months.map((m) => m.count));
  // A plain bar until the whole year is up, then the peaks change color.
  const recolor = {
    className: "transition-colors duration-500",
    style: { transitionDelay: `${revealAt}s` },
  };

  return (
    <div className="w-full flex flex-col gap-2">
      <div className="flex items-end gap-[5px] md:gap-2 h-[170px] md:h-[200px] border-b border-leaf">
        {months.map((m, i) => {
          const peak = run && peaks.includes(m.key);
          const delay = START + i * STEP;
          return (
            <div
              key={m.key}
              className="flex-1 h-full flex flex-col items-center justify-end gap-1"
            >
              <motion.span
                className={clsx(
                  "text-[11px] font-bold leading-none",
                  recolor.className,
                  peak ? "text-champagne" : "text-sand"
                )}
                style={recolor.style}
                initial={false}
                animate={{ opacity: run ? (m.count === 0 ? 0.4 : 1) : 0 }}
                transition={{ duration: 0.3, delay }}
              >
                {m.count}
              </motion.span>
              <motion.div
                className={clsx(
                  "w-full min-h-[2px]",
                  recolor.className,
                  peak ? "bg-leaf" : "bg-leaf/28"
                )}
                style={recolor.style}
                initial={false}
                animate={{
                  height: run ? `${(m.count / max) * MAX_BAR_PERCENT}%` : "0%",
                }}
                transition={{ duration: GROW_SECONDS, delay, ease: "easeOut" }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-[5px] md:gap-2">
        {months.map((m) => (
          <span
            key={m.key}
            className={clsx(
              "flex-1 text-center text-[10px] md:text-xs font-semibold uppercase",
              recolor.className,
              run && peaks.includes(m.key) ? "text-champagne" : "text-sand"
            )}
            style={recolor.style}
          >
            {m.label}
          </span>
        ))}
      </div>
    </div>
  );
};

/**
 * Movies together per month. Plays once: the bars grow from January on, then
 * the top month turns gold as the title and its movies fade in.
 */
const OurMonthSlide = ({ person }: PersonSlideProps) => {
  const peaks = person.peakMonths;
  const { ref, run } = useReveal();
  const revealAt =
    START + Math.max(0, person.months.length - 1) * STEP + GROW_SECONDS;
  const fadeIn = (delay: number) => ({
    initial: false,
    animate: { opacity: run ? 1 : 0 },
    transition: { duration: 0.5, delay },
  });

  return (
    <div ref={ref} className="w-full h-full">
      <GalaSlide
        className="max-w-[680px] gap-7 md:gap-10"
        header={
          <motion.div {...fadeIn(revealAt)}>
            <GalaTitle>
              {t("person.month.title", {
                count: peaks.length,
                months: andList(peaks.map((m) => monthName(m.month))),
              })}
            </GalaTitle>
          </motion.div>
        }
      >
        <MonthChart
          months={person.months}
          peaks={peaks.map((m) => m.key)}
          run={run}
          revealAt={revealAt}
        />

        <motion.div
          {...fadeIn(revealAt + 0.3)}
          className="w-full flex flex-col md:flex-row gap-2.5"
        >
          {peaks.map((m) => (
            <div
              key={m.key}
              className="flex-1 border border-leaf/50 bg-panel px-4 py-3.5"
            >
              <GalaLabel>
                {t("person.month.heading", {
                  month: monthName(m.month),
                  count: m.count,
                })}
              </GalaLabel>
              <p className="mt-2 font-bodoni text-[15px] leading-normal">
                {dotList(
                  person.watches
                    .filter((w) => w.date.startsWith(m.key))
                    .map((w) => w.title)
                )}
              </p>
            </div>
          ))}
        </motion.div>
      </GalaSlide>
    </div>
  );
};

export default OurMonthSlide;
