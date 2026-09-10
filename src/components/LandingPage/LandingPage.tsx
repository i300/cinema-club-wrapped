import { SlideTitle } from "../Slide";
import YearCard from "../YearCard/YearCard";
import { featuredPosters as posters2025 } from "../../data/2025/featuredPosters";
import { featuredPosters as posters2026 } from "../../data/2026/featuredPosters";

interface LandingPageProps {
  /** Called with the selected year */
  onSelectYear: (year: number) => void;
}

/**
 * LandingPage - Year picker shown before any wrapped is opened
 */
const LandingPage = ({ onSelectYear }: LandingPageProps) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-8 md:gap-12 px-4 py-8 overflow-hidden">
      <div className="flex flex-col items-center text-center">
        <SlideTitle className="text-[4rem] md:text-[5.5rem] mb-0!">
          Cinema Club
        </SlideTitle>
        <p className="font-bold italic text-[2rem] md:text-[2.5rem]">Wrapped</p>
      </div>

      <div className="w-full max-w-[900px] flex flex-col md:flex-row gap-4 md:gap-6">
        <YearCard
          year={2026}
          label="In progress"
          posters={posters2026}
          onClick={() => onSelectYear(2026)}
        />
        <YearCard
          year={2025}
          label="Wrapped"
          posters={posters2025}
          onClick={() => onSelectYear(2025)}
        />
      </div>

      <p className="text-sm text-white/50">Pick a year</p>
    </div>
  );
};

export default LandingPage;
