import GalaSlide, { GalaAside, GalaLabel } from "../gala/GalaSlide";
import { PICKER_PEOPLE } from "../../data/2026/pickerPeople";
import { dotList, otherCompanions, shortDate, venueLabel } from "./format";
import { t } from "../../i18n";
import type { DiaryWatch } from "../../types";
import type { PersonSlideProps } from "./person/types";

interface StubProps {
  label: string;
  watch: DiaryWatch;
  viewer: string;
  /** People worth naming first, most-seen first. */
  known: string[];
}

/** The first or last movie this person saw with Jerry. */
const Stub = ({ label, watch, viewer, known }: StubProps) => {
  const details = [
    otherCompanions(watch, viewer, known),
    watch.location && venueLabel(watch.location, viewer),
  ].filter((detail): detail is string => Boolean(detail));

  return (
    <div className="w-full border border-leaf/55 bg-panel px-3.5 py-3">
      <GalaLabel>{dotList([label, shortDate(watch.date)])}</GalaLabel>
      <p className="mt-1 font-limelight text-[22px] leading-tight">
        {watch.title}
      </p>
      {details.length > 0 && (
        <p className="mt-0.5 font-bodoni italic text-sm text-sand">
          {dotList(details)}
        </p>
      )}
    </div>
  );
};

const WelcomeSlide2026 = ({ person, stats }: PersonSlideProps) => {
  const { firstWatch, lastWatch } = person;
  const known = stats.people
    .map((p) => p.name)
    .filter((name) => PICKER_PEOPLE.includes(name));

  return (
    <GalaSlide
      sunburst="-top-[298px] md:-top-[240px]"
      className="max-w-[560px]"
      header={
        <div className="flex flex-col items-center gap-3.5 text-center">
          <p className="font-bodoni font-bold text-[46px] leading-none tracking-[0.04em] text-leaf">
            {stats.diaryYear}
          </p>
          <GalaLabel className="tracking-[0.3em]!">{t("welcome.eyebrow")}</GalaLabel>
          <h1 className="font-limelight text-[52px] md:text-[68px] leading-[0.98] text-champagne whitespace-pre-line">
            {t("welcome.title")}
          </h1>
          <div className="flex items-center gap-3">
            <span className="w-10 h-px bg-leaf" />
            <span className="pl-[0.5em] text-[15px] font-bold uppercase tracking-[0.5em] text-leaf">
              {t("welcome.wrapped")}
            </span>
            <span className="w-10 h-px bg-leaf" />
          </div>
          <GalaAside className="mt-1">{t("welcome.tagline")}</GalaAside>
        </div>
      }
    >
      {firstWatch && lastWatch && (
        <div className="w-full flex flex-col items-center gap-2.5 mt-8 mb-8">
          <Stub
            label={t("welcome.openingNight")}
            watch={firstWatch}
            viewer={person.name}
            known={known}
          />
          {person.count > 1 && (
            <>
              <div className="flex items-center gap-2.5">
                <span className="w-px h-3.5 bg-leaf/50" />
                <span className="text-[11px] uppercase tracking-[0.26em] text-sand">
                  {t("welcome.countTogether", { count: person.count })}
                </span>
                <span className="w-px h-3.5 bg-leaf/50" />
              </div>
              <Stub
                label={t("welcome.finalReel")}
                watch={lastWatch}
                viewer={person.name}
                known={known}
              />
            </>
          )}
        </div>
      )}

      <p className="mt-auto md:mt-0 text-[11px] uppercase tracking-[0.06em] text-sand text-center">
        {t("welcome.credits")}
      </p>
    </GalaSlide>
  );
};

export default WelcomeSlide2026;
