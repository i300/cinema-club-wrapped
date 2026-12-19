import Slide from "../../Slide";
import MoviePoster from "../../MoviePoster/MoviePoster";
import ProfileImage from "../../ProfileImage/ProfileImage";
import { t } from "../../../i18n";
import {
  andList,
  hoursMinutes,
  monthName,
  posterOf,
  shortDate,
  venueLabel,
} from "../format";
import { showOurMonth, showOurSpot } from "./visibility";
import type { DiaryWatch } from "../../../types";
import type { PersonSlideProps } from "./types";

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-baseline justify-between gap-3 py-1.5 border-b border-dashed border-white/15">
    <span className="font-marquee uppercase tracking-[0.1em] text-[0.65rem] text-mist shrink-0">
      {label}
    </span>
    <span className="font-marquee text-sm text-white text-right truncate">
      {value}
    </span>
  </div>
);

const Bookend = ({ label, watch }: { label: string; watch: DiaryWatch }) => (
  <div className="flex-1 min-w-0">
    <p className="font-marquee uppercase tracking-[0.1em] text-[0.6rem] text-mist">
      {t("person.card.bookend", { label, date: shortDate(watch.date) })}
    </p>
    <p className="font-marquee text-sm text-white leading-tight truncate">
      {watch.title}
    </p>
  </div>
);

/** A compact, screenshot-friendly summary — must fit a 390×844 screen unscrolled. */
const YourCardSlide = ({ person, stats }: PersonSlideProps) => {
  const top = person.sharedFavorites[0];

  return (
    <Slide className="flex flex-col items-center justify-center w-full mx-auto max-sm:h-full">
      <div className="w-full max-w-[400px] border border-white/15 bg-white/5 rounded-md overflow-hidden shadow-slide">
        <div className="h-1 bg-gradient-to-r from-projector via-marquee to-projector" />

        <div className="p-5 max-sm:p-4 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <ProfileImage
              name={person.name}
              className="w-12 h-12 shrink-0"
              small
            />
            <div className="min-w-0">
              <p className="font-marquee uppercase tracking-[0.16em] text-[0.65rem] text-marquee">
                {t("person.card.brand", {
                  year: stats.firstWatch?.date.slice(0, 4) ?? "",
                })}
              </p>
              <p className="font-marquee text-2xl font-semibold text-white leading-tight lowercase truncate">
                {person.name}
              </p>
            </div>
          </div>

          <div className="flex items-end gap-4">
            <div>
              <p className="font-marquee text-6xl font-semibold text-projector leading-none">
                {person.count}
              </p>
              <p className="text-xs text-mist mt-1">
                {t("person.moviesTogether", { count: person.count })}
              </p>
            </div>
            {person.runtimeKnownFor > 0 && (
              <div>
                <p className="font-marquee text-3xl font-semibold text-white leading-none">
                  {hoursMinutes(person.hours, person.minutes)}
                </p>
                <p className="text-xs text-mist mt-1">{t("person.inTheDark")}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col">
            {showOurSpot(person) && (
              <Row
                label={t("person.card.ourSpot")}
                value={andList(
                  person.topVenues.map((v) =>
                    venueLabel(v.location, person.name)
                  )
                )}
              />
            )}
            {showOurMonth(person) && (
              <Row
                label={t("person.card.ourMonth")}
                value={andList(
                  person.peakMonths.map((m) => monthName(m.month))
                )}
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

          {top && (
            <div className="flex items-center gap-3">
              <MoviePoster movie={posterOf(top)} className="w-14" />
              <div className="min-w-0">
                <p className="font-marquee uppercase tracking-[0.1em] text-[0.6rem] text-mist">
                  {t("person.card.bestTogether")}
                </p>
                <p className="font-marquee text-lg text-white leading-tight truncate">
                  {top.title}
                </p>
                <p className="font-marquee text-sm text-projector">
                  {t("person.card.jerrysRank", { rank: top.favoriteRank ?? "" })}
                </p>
              </div>
            </div>
          )}

          {person.firstWatch && person.lastWatch && (
            <div className="flex gap-4 pt-3 border-t border-white/12">
              <Bookend label={t("person.card.first")} watch={person.firstWatch} />
              <Bookend label={t("person.card.latest")} watch={person.lastWatch} />
            </div>
          )}
        </div>
      </div>
    </Slide>
  );
};

export default YourCardSlide;
