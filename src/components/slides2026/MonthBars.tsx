import clsx from "clsx";
import type { MonthBucket } from "../../types";

interface MonthBarsProps {
  months: MonthBucket[];
  /** Keys ("YYYY-MM") of the months to draw in the marquee accent. */
  highlight: string[];
  className?: string;
}

/** Month-by-month bar chart shared by PaceSlide and the per-person OurMonthSlide. */
const MonthBars = ({ months, highlight, className }: MonthBarsProps) => {
  const maxCount = Math.max(1, ...months.map((m) => m.count));

  return (
    <div className={clsx("flex items-end gap-1.5 w-full h-40 px-1", className)}>
      {months.map((m) => {
        const isPeak = highlight.includes(m.key);
        return (
          <div
            key={m.key}
            className="flex-1 flex flex-col items-center justify-end h-full gap-1.5"
          >
            <span
              className={clsx(
                "font-marquee text-sm",
                isPeak ? "text-marquee" : "text-white/80"
              )}
            >
              {m.count}
            </span>
            <div
              className={clsx(
                "w-full max-w-[44px] rounded-t-sm",
                isPeak ? "bg-marquee" : "bg-projector/80"
              )}
              style={{
                height: `${Math.max(4, (m.count / maxCount) * 100)}%`,
              }}
            />
            <span className="font-marquee text-[0.7rem] text-mist uppercase">
              {m.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default MonthBars;
