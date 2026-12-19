import clsx from "clsx";
import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import ProfileImage from "../ProfileImage/ProfileImage";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import { t } from "../../i18n";
import type { Stats2026 } from "../../types";

const RegularsSlide = ({ stats }: { stats: Stats2026 }) => {
  const top = stats.people[0]?.count ?? 1;

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("regulars.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">{t("regulars.title")}</SlideTitle>
      <p className="text-sm text-mist text-center mb-4 max-w-[46ch]">
        {t("regulars.subtitle", { count: stats.uniquePeopleCount })}
      </p>

      <ScrollableFade className="flex flex-col gap-1 w-full max-h-[62vh] max-sm:max-h-none max-sm:flex-1 max-sm:min-h-0">
        {stats.people.map((person, i) => (
          <div
            key={person.name}
            className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3 py-1.5 border-b border-white/8"
          >
            <div className="flex items-center gap-2 min-w-0">
              <ProfileImage
                name={person.name}
                className="w-7 h-7 shrink-0"
                small
              />
              <span className="font-marquee text-sm text-white lowercase truncate">
                {person.name}
              </span>
            </div>
            <div className="h-2.5 bg-white/10 rounded-sm overflow-hidden">
              <div
                className={clsx(
                  "h-full rounded-sm",
                  i < 3 ? "bg-marquee" : "bg-projector"
                )}
                style={{ width: `${(person.count / top) * 100}%` }}
              />
            </div>
            <span className="font-marquee text-sm text-mist text-right">
              {person.count}
            </span>
          </div>
        ))}
      </ScrollableFade>
    </Slide>
  );
};

export default RegularsSlide;
