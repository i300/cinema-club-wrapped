import clsx from "clsx";
import Slide, { SlideTitle, SlideEyebrow } from "../../Slide";
import MoviePoster from "../../MoviePoster/MoviePoster";
import { isNewRelease } from "../../../utils/stats2026";
import { t } from "../../../i18n";
import { posterOf, ratingLabel } from "../format";
import type { DiaryWatch, PersonStats2026, Stats2026 } from "../../../types";
import type { PersonSlideProps } from "./types";

/** Percentage points their new-release share must stray from Jerry's. */
const VERDICT_POINTS = 5;
/** Star gap between old and new worth a line. */
const RATING_GAP_STARS = 0.3;

type Verdict = "premieres" | "classics" | "mix";

const percent = (n: number, of: number): number =>
  of > 0 ? Math.round((n / of) * 100) : 0;

const verdictOf = (person: PersonStats2026, stats: Stats2026): Verdict => {
  const diff =
    percent(person.newReleaseCount, person.count) -
    percent(stats.newReleaseCount, stats.totalWatches);
  const theirYear = person.averageReleaseYear ?? 0;
  const jerryYear = stats.averageReleaseYear ?? 0;
  if (diff >= VERDICT_POINTS && theirYear >= jerryYear) return "premieres";
  if (diff <= -VERDICT_POINTS && theirYear <= jerryYear) return "classics";
  return "mix";
};

const Tile = ({ value, label }: { value: string; label: string }) => (
  <div className="flex-1 border border-white/12 bg-white/5 px-3 py-3 text-center">
    <p className="font-marquee text-4xl font-semibold text-projector leading-none whitespace-nowrap">
      {value}
    </p>
    <p className="text-xs text-mist mt-2">{label}</p>
  </div>
);

/**
 * One dot per watch, stacked by release year from the oldest film to the
 * diary's year. New releases are lit up.
 */
const ReleaseTimeline = ({
  watches,
  diaryYear,
}: {
  watches: DiaryWatch[];
  diaryYear: number;
}) => {
  const byYear = new Map<number, DiaryWatch[]>();
  for (const w of watches) {
    byYear.set(w.releaseYear, [...(byYear.get(w.releaseYear) ?? []), w]);
  }
  const first = Math.min(...byYear.keys());
  // Round the axis out to whole decades so the labels read cleanly.
  const start = Math.floor(first / 10) * 10;
  const span = Math.max(diaryYear - start, 1);
  const left = (year: number) => `${((year - start) / span) * 100}%`;
  const tallest = Math.max(...[...byYear.values()].map((l) => l.length));
  const decades: number[] = [];
  for (let d = start; d <= diaryYear; d += 10) decades.push(d);

  return (
    <div className="w-full px-1">
      <div
        className="relative w-full"
        style={{ height: `${tallest * 0.6 + 0.25}rem` }}
      >
        {[...byYear.entries()].map(([year, list]) =>
          list.map((w, i) => (
            <span
              key={`${w.title}-${w.date}`}
              title={t("format.titleWithYear", { title: w.title, year })}
              className={clsx(
                "absolute w-2 h-2 rounded-full -translate-x-1/2",
                isNewRelease(w, diaryYear) ? "bg-marquee" : "bg-projector/70"
              )}
              style={{ left: left(year), bottom: `${i * 0.6}rem` }}
            />
          ))
        )}
      </div>
      <div className="relative w-full h-5 border-t border-white/20 mt-1">
        {decades.map((d) => (
          <span
            key={d}
            className="absolute top-1 text-[0.65rem] text-mist -translate-x-1/2"
            style={{ left: left(d) }}
          >
            {t("person.openingNight.decadeTick", { yy: String(d).slice(2) })}
          </span>
        ))}
      </div>
    </div>
  );
};

const ratingLine = (person: PersonStats2026): string | null => {
  const { newAverageRating: fresh, olderAverageRating: older } = person;
  if (fresh === null || older === null) return null;
  if (Math.abs(older - fresh) < RATING_GAP_STARS) return null;
  return t(
    older > fresh
      ? "person.openingNight.ratingOlderWon"
      : "person.openingNight.ratingNewerWon",
    { older: ratingLabel(older), fresh: ratingLabel(fresh) }
  );
};

/** New releases vs. older films: what era did this person watch with Jerry? */
const OpeningNightSlide = ({ person, stats }: PersonSlideProps) => {
  const verdict = verdictOf(person, stats);
  const { oldestWatch } = person;
  const rating = ratingLine(person);

  return (
    <Slide className="flex flex-col items-center w-full mx-auto">
      <SlideEyebrow>{t(`person.openingNight.eyebrow.${verdict}`)}</SlideEyebrow>
      <SlideTitle variant="marquee">
        {t(`person.openingNight.title.${verdict}`)}
      </SlideTitle>

      <div className="flex flex-col gap-5 w-full max-w-md">
        <div className="flex gap-2">
          <Tile
            value={t("person.openingNight.newReleasesValue", {
              count: person.newReleaseCount,
              total: person.count,
            })}
            label={t("person.openingNight.newReleasesLabel")}
          />
          {person.averageReleaseYear !== null && (
            <Tile
              value={String(person.averageReleaseYear)}
              label={t("person.openingNight.averageYearLabel")}
            />
          )}
        </div>
        <p className="text-xs text-mist text-center -mt-2">
          {t("person.openingNight.wholeYear", {
            percent: percent(stats.newReleaseCount, stats.totalWatches),
            year: stats.averageReleaseYear ?? "",
          })}
        </p>

        {stats.diaryYear !== null && (
          <ReleaseTimeline watches={person.watches} diaryYear={stats.diaryYear} />
        )}

        {oldestWatch && (
          <div className="flex items-center gap-3 border-t border-white/10 pt-4">
            <MoviePoster
              movie={posterOf(oldestWatch)}
              className="w-12 shrink-0"
              fallback={<span className="w-12" />}
            />
            <div className="min-w-0">
              <p className="font-marquee uppercase tracking-[0.1em] text-[0.65rem] text-marquee">
                {t("person.openingNight.oldestTogether")}
              </p>
              <p className="font-marquee text-base text-white truncate">
                {oldestWatch.title}
              </p>
              <p className="text-xs text-mist">{oldestWatch.releaseYear}</p>
            </div>
          </div>
        )}

        {rating && (
          <p className="text-sm text-white/80 text-center">{rating}</p>
        )}
      </div>
    </Slide>
  );
};

export default OpeningNightSlide;
