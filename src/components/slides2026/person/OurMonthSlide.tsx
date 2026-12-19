import Slide, { SlideTitle, SlideEyebrow } from "../../Slide";
import ScrollableFade from "../../ScrollableFade/ScrollableFade";
import MonthBars from "../MonthBars";
import { t } from "../../../i18n";
import { andList, dotList, monthName } from "../format";
import type { PersonSlideProps } from "./types";

const OurMonthSlide = ({ person }: PersonSlideProps) => {
  const peaks = person.peakMonths;
  const names = andList(peaks.map((m) => monthName(m.month)));
  const each = peaks[0]?.count ?? 0;

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("person.month.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">
        {t("person.month.title", { count: peaks.length, months: names })}
      </SlideTitle>

      <ScrollableFade className="flex flex-col items-center gap-5 w-full">
        <MonthBars
          months={person.months}
          highlight={peaks.map((m) => m.key)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
          {peaks.map((m) => (
            <div
              key={m.key}
              className="border border-white/12 bg-white/5 px-4 py-3"
            >
              <p className="font-marquee uppercase tracking-[0.1em] text-[0.7rem] text-projector">
                {t("person.month.heading", {
                  month: monthName(m.month),
                  count: each,
                })}
              </p>
              <p className="text-sm text-white/85 mt-1 leading-relaxed">
                {dotList(
                  person.watches
                    .filter((w) => w.date.startsWith(m.key))
                    .map((w) => w.title)
                )}
              </p>
            </div>
          ))}
        </div>
      </ScrollableFade>
    </Slide>
  );
};

export default OurMonthSlide;
