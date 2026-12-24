import GalaSlide, { GalaLabel } from "../../gala/GalaSlide";
import GalaPoster from "../../gala/GalaPoster";
import Medallion from "../../gala/Medallion";
import { t } from "../../../i18n";
import {
  displayName,
  monthName,
  nameList,
  posterOf,
  shortDate,
  venueLabel,
} from "../format";
import { showOurMonth, showOurSpot } from "./visibility";
import type { DiaryWatch, PersonStats2026 } from "../../../types";
import type { PersonSlideProps } from "./types";

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-baseline justify-between gap-3 py-2.5 border-b border-leaf/25">
    <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-sand">
      {label}
    </span>
    <span className="font-limelight text-[17px] leading-tight text-right">
      {value}
    </span>
  </div>
);

/** Movies and hours together on a gold ticket with a perforated stub. */
const Ticket = ({ person }: { person: PersonStats2026 }) => (
  <div className="gala-ticket relative flex w-full h-[132px] shrink-0 bg-leaf text-ink">
    <div className="absolute inset-[7px] border border-ink/40" />
    <div className="flex-1 flex items-center justify-center gap-3">
      <span className="font-bodoni font-bold text-[62px] leading-none">
        {person.count}
      </span>
      <span className="max-w-[90px] text-[13px] font-bold uppercase leading-[1.3] tracking-[0.1em]">
        {t("person.moviesTogether", { count: person.count })}
      </span>
    </div>
    {person.runtimeKnownFor > 0 && (
      <div className="relative w-28 shrink-0 flex flex-col items-center justify-center gap-2 border-l-2 border-dashed border-ink">
        {/* Punched notches at both ends of the perforation. */}
        <span className="absolute -left-[11px] -top-2.5 w-5 h-5 rounded-full bg-ink" />
        <span className="absolute -left-[11px] -bottom-2.5 w-5 h-5 rounded-full bg-ink" />
        <span className="gala-numeral text-[28px] leading-[1.05] text-center">
          {t("person.card.hours", { hours: person.hours })}
          <br />
          {t("person.card.minutes", { minutes: person.minutes })}
        </span>
        <span className="text-[11px] font-bold uppercase leading-none tracking-[0.1em]">
          {t("person.card.watched")}
        </span>
      </div>
    )}
  </div>
);

/** A compact, screenshot-friendly summary — must fit a 390×844 screen unscrolled. */
const YourCardSlide = ({ person, stats }: PersonSlideProps) => {
  // The middle frame is the best favorite we saw together that isn't already
  // the first or last movie, so no poster shows twice.
  const bookends = [person.firstWatch?.title, person.lastWatch?.title];
  const top = person.sharedFavorites.find((w) => !bookends.includes(w.title));
  const frames = [
    person.firstWatch && {
      label: t("person.card.first"),
      watch: person.firstWatch,
    },
    top && {
      label: t("person.card.jerrysRank", { rank: top.favoriteRank ?? "" }),
      watch: top,
    },
    person.lastWatch && {
      label: t("person.card.latest"),
      watch: person.lastWatch,
    },
  ].filter((frame): frame is { label: string; watch: DiaryWatch } =>
    Boolean(frame)
  );

  return (
    <GalaSlide
      className="max-w-[420px] gap-5"
      header={
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex items-center justify-center gap-4">
            <Medallion name={person.name} className="w-[68px] h-[68px] p-[3px]" />
            <h2 className="font-limelight text-[48px] leading-none text-champagne">
              {displayName(person.name)}
            </h2>
          </div>
          <GalaLabel className="whitespace-nowrap">
            {t("person.card.brand", { year: stats.diaryYear ?? "" })}
          </GalaLabel>
        </div>
      }
    >
      <Ticket person={person} />

      <div className="w-full border-t border-leaf/45">
        {showOurSpot(person) && (
          <Row
            label={t("person.card.ourSpot")}
            value={nameList(
              person.topVenues.map((v) => venueLabel(v.location, person.name))
            )}
          />
        )}
        {showOurMonth(person) && (
          <Row
            label={t("person.card.ourMonth")}
            value={nameList(person.peakMonths.map((m) => monthName(m.month)))}
          />
        )}
        {person.sharedFavorites.length > 0 && (
          <Row
            label={t("person.card.sharedFavorites")}
            value={t("person.card.sharedFavoritesValue", {
              shared: person.sharedFavorites.length,
              total: stats.favorites.length,
            })}
          />
        )}
      </div>

      {/* Three frames of film, running out to the page's gold rules on phones. */}
      <div className="w-full flex flex-col gap-3">
        <div className="max-md:-mx-4 py-[7px] flex flex-col gap-[7px] border-y border-leaf bg-panel">
          <div className="gala-sprockets" aria-hidden="true" />
          <div className="flex justify-center gap-2.5 px-4">
            {frames.map(({ label, watch }) => (
              <div key={label} className="flex-1 max-w-[33%]">
                <GalaPoster movie={posterOf(watch)} />
              </div>
            ))}
          </div>
          <div className="gala-sprockets" aria-hidden="true" />
        </div>
        <div className="flex justify-center gap-2.5 md:px-4">
          {frames.map(({ label, watch }) => (
            <div key={label} className="flex-1 max-w-[33%] text-center">
              <p className="text-[11px] leading-tight font-bold uppercase tracking-[0.14em] text-leaf">
                {label}
              </p>
              <p className="mt-0.5 text-xs leading-tight text-sand">
                {shortDate(watch.date)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </GalaSlide>
  );
};

export default YourCardSlide;
