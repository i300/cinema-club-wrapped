import clsx from "clsx";
import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import ScrollableFade from "../ScrollableFade/ScrollableFade";
import type { DiaryDirector, Stats2026 } from "../../types";

/** Distinct films for a director, each liked only if every watch of it was. */
const distinctFilms = (director: DiaryDirector) => {
  const byTitle = new Map<string, boolean>();
  for (const w of director.watches) {
    byTitle.set(w.title, (byTitle.get(w.title) ?? true) && w.liked);
  }
  return [...byTitle.entries()].map(([title, liked]) => ({ title, liked }));
};

const DirectorStreakSlide = ({ stats }: { stats: Stats2026 }) => {
  const lead = stats.topDirectors[0];
  if (!lead) {
    return (
      <Slide className="flex flex-col items-center justify-center w-full mx-auto max-sm:h-full">
        <SlideEyebrow>director loyalty</SlideEyebrow>
        <SlideTitle variant="marquee">No director came up twice</SlideTitle>
      </Slide>
    );
  }

  const films = distinctFilms(lead);
  const likedFilms = films.filter((f) => f.liked).length;
  const perfect = likedFilms === films.length;
  const runnersUp = stats.topDirectors.slice(1, 3);

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>director loyalty</SlideEyebrow>
      <SlideTitle variant="marquee">
        {perfect
          ? `A perfect ${lead.name} run`
          : `${likedFilms} of ${films.length} ${lead.name} films landed`}
      </SlideTitle>

      <ScrollableFade className="flex flex-col items-center gap-4 w-full">
        <p className="text-sm text-mist text-center max-w-[48ch]">
          {films.length} {lead.name} {films.length === 1 ? "film" : "films"} this
          year
          {perfect ? " — every one a hit." : `, ${likedFilms} liked.`}
        </p>

        <div className="flex flex-wrap justify-center gap-2">
          {films.map((f) => (
            <span
              key={f.title}
              className={clsx(
                "font-marquee text-sm px-3 py-1.5 flex items-center gap-1.5",
                f.liked
                  ? "bg-projector text-[#211d17]"
                  : "bg-white/8 text-mist line-through decoration-white/30"
              )}
            >
              {f.liked && <span aria-hidden>&hearts;</span>}
              {f.title}
            </span>
          ))}
        </div>

        {runnersUp.length > 0 && (
          <p className="text-xs text-mist mt-1">
            Also on rotation:{" "}
            {runnersUp
              .map((d) => `${d.name} (${d.count})`)
              .join(" · ")}
          </p>
        )}
      </ScrollableFade>
    </Slide>
  );
};

export default DirectorStreakSlide;
