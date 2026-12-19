import Slide, { SlideTitle } from "../Slide";
import { longDate, companions } from "./format";
import { t } from "../../i18n";
import type { DiaryWatch, Stats2026 } from "../../types";

const Bookend = ({ label, watch }: { label: string; watch: DiaryWatch }) => (
  <div className="flex-1 min-w-0 border border-white/12 bg-white/5 px-4 py-3 text-left">
    <div className="h-[3px] w-8 bg-projector mb-2" />
    <p className="font-marquee uppercase tracking-[0.12em] text-[0.68rem] text-mist">
      {label}
    </p>
    <p className="font-marquee text-lg text-white leading-tight mt-1 truncate">
      {watch.title}
    </p>
    <p className="text-sm text-mist mt-0.5">{longDate(watch.date)}</p>
    <p className="text-xs text-marquee italic mt-1 truncate">
      {companions(watch.people)}
    </p>
  </div>
);

const WelcomeSlide2026 = ({ stats }: { stats: Stats2026 }) => {
  return (
    <Slide className="h-full flex flex-col items-center justify-center relative">
      <div className="flex flex-col items-center justify-center text-center flex-1 gap-2">
        <p className="font-marquee uppercase tracking-[0.16em] text-sm text-projector">
          {t("welcome.eyebrow")}
        </p>
        <SlideTitle variant="marquee" className="text-4xl md:text-6xl mb-0!">
          {t("welcome.title")}
        </SlideTitle>
        <p className="text-mist italic max-w-[34ch]">
          {t("welcome.tagline")}
        </p>
      </div>

      {stats.firstWatch && stats.lastWatch && (
        <div className="w-full max-w-[560px] flex items-stretch gap-3 mb-6 max-sm:flex-col">
          <Bookend label={t("welcome.openingNight")} watch={stats.firstWatch} />
          <div className="self-center font-marquee text-2xl text-projector max-sm:rotate-90">
            &rarr;
          </div>
          <Bookend label={t("welcome.mostRecent")} watch={stats.lastWatch} />
        </div>
      )}

      <div className="mb-4 flex flex-col gap-2 items-center justify-center">
        <span className="text-sm text-mist">{t("welcome.dataFrom")}</span>
        <img src="letterboxd.svg" className="h-5" alt={t("welcome.letterboxdAlt")} />
        <span className="text-sm text-mist">{t("welcome.madeBy")}</span>
      </div>
    </Slide>
  );
};

export default WelcomeSlide2026;
