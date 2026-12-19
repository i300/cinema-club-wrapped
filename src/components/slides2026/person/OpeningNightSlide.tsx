import clsx from "clsx";
import Slide, { SlideTitle, SlideEyebrow } from "../../Slide";
import MoviePoster from "../../MoviePoster/MoviePoster";
import { t } from "../../../i18n";
import { posterOf, ratingLabel } from "../format";
import type {
  DecadeBucket,
  DiaryWatch,
  PersonStats2026,
  Stats2026,
} from "../../../types";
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
 * This person's watches per release decade. The diary year's decade is lit,
 * matching the year-wide decade chart this slide replaced.
 */
const DecadeBars = ({
  decades,
  diaryYear,
}: {
  decades: DecadeBucket[];
  diaryYear: number | null;
}) => {
  const maxCount = Math.max(1, ...decades.map((d) => d.count));
  const currentDecade =
    diaryYear === null ? null : Math.floor(diaryYear / 10) * 10;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {decades.map((d) => (
        <div
          key={d.decade}
          className="grid grid-cols-[3.5rem_1fr_1.75rem] items-center gap-3"
        >
          <span className="font-marquee text-sm text-white">{d.label}</span>
          <div className="h-4 bg-white/10 rounded-sm overflow-hidden">
            {d.count > 0 && (
              <div
                className={clsx(
                  "h-full rounded-sm",
                  d.decade === currentDecade ? "bg-projector" : "bg-mist/60"
                )}
                style={{ width: `${Math.max(3, (d.count / maxCount) * 100)}%` }}
              />
            )}
          </div>
          <span
            className={clsx(
              "font-marquee text-sm text-right",
              d.count > 0 ? "text-mist" : "text-white/25"
            )}
          >
            {d.count}
          </span>
        </div>
      ))}
    </div>
  );
};

/** Oldest or newest film together: poster, title, year. */
const Bookend = ({ label, watch }: { label: string; watch: DiaryWatch }) => (
  <div className="flex flex-1 min-w-0 items-center gap-3">
    <MoviePoster
      movie={posterOf(watch)}
      className="w-10 shrink-0"
      fallback={<span className="w-10" />}
    />
    <div className="min-w-0">
      <p className="font-marquee uppercase tracking-[0.1em] text-[0.65rem] text-marquee">
        {label}
      </p>
      <p className="font-marquee text-sm text-white truncate">{watch.title}</p>
      <p className="text-xs text-mist">{watch.releaseYear}</p>
    </div>
  </div>
);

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

/**
 * New releases vs. older films: what era did this person watch with Jerry?
 * Their decade chart, new-release split and average year, bookended by the
 * oldest and newest film together.
 */
const OpeningNightSlide = ({ person, stats }: PersonSlideProps) => {
  const verdict = verdictOf(person, stats);
  const { oldestWatch, newestWatch } = person;
  const rating = ratingLine(person);

  return (
    <Slide className="flex flex-col items-center w-full mx-auto">
      <SlideEyebrow>{t(`person.openingNight.eyebrow.${verdict}`)}</SlideEyebrow>
      <SlideTitle variant="marquee">
        {t(`person.openingNight.title.${verdict}`)}
      </SlideTitle>

      <div className="flex flex-col gap-4 w-full max-w-md">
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

        {person.decades.length > 0 && (
          <DecadeBars decades={person.decades} diaryYear={stats.diaryYear} />
        )}

        {oldestWatch && (
          <div className="flex gap-4 border-t border-white/10 pt-4">
            <Bookend
              label={t("person.openingNight.oldestTogether")}
              watch={oldestWatch}
            />
            {newestWatch &&
              newestWatch.releaseYear !== oldestWatch.releaseYear && (
                <Bookend
                  label={t("person.openingNight.newestTogether")}
                  watch={newestWatch}
                />
              )}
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
