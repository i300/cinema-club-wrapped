import clsx from "clsx";
import GalaSlide, { GalaLabel, GalaTitle } from "../../gala/GalaSlide";
import { t } from "../../../i18n";
import { andList, dotList, monthName } from "../format";
import type { MonthBucket } from "../../../types";
import type { PersonSlideProps } from "./types";

/** Tallest bar, as a share of the chart; leaves room for the count above it. */
const MAX_BAR_PERCENT = 84;

const MonthChart = ({
  months,
  peaks,
}: {
  months: MonthBucket[];
  peaks: string[];
}) => {
  const max = Math.max(1, ...months.map((m) => m.count));

  return (
    <div className="w-full flex flex-col gap-2">
      <div className="flex items-end gap-[5px] md:gap-2 h-[170px] md:h-[200px] border-b border-leaf">
        {months.map((m) => {
          const peak = peaks.includes(m.key);
          return (
            <div
              key={m.key}
              className="flex-1 h-full flex flex-col items-center justify-end gap-1"
            >
              <span
                className={clsx(
                  "text-[11px] font-bold leading-none",
                  peak ? "text-champagne" : "text-sand",
                  m.count === 0 && "opacity-40"
                )}
              >
                {m.count}
              </span>
              <div
                className={clsx("w-full min-h-[2px]", peak ? "bg-leaf" : "bg-leaf/28")}
                style={{ height: `${(m.count / max) * MAX_BAR_PERCENT}%` }}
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
              peaks.includes(m.key) ? "text-champagne" : "text-sand"
            )}
          >
            {m.label}
          </span>
        ))}
      </div>
    </div>
  );
};

const OurMonthSlide = ({ person }: PersonSlideProps) => {
  const peaks = person.peakMonths;

  return (
    <GalaSlide className="max-w-[680px] gap-7 md:gap-10">
      <GalaTitle>
        {t("person.month.title", {
          count: peaks.length,
          months: andList(peaks.map((m) => monthName(m.month))),
        })}
      </GalaTitle>

      <MonthChart months={person.months} peaks={peaks.map((m) => m.key)} />

      <div className="w-full flex flex-col md:flex-row gap-2.5">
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
      </div>
    </GalaSlide>
  );
};

export default OurMonthSlide;
