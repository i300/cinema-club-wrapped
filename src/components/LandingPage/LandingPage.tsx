import { SlideTitle } from "../Slide";
import YearCard from "../YearCard/YearCard";
import { posterPool as posters2025 } from "../../data/2025/featuredPosters";
import { posterPool as posters2026 } from "../../data/2026/featuredPosters";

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
      <SlideTitle className="text-[3rem] md:text-[4.5rem] mb-0! text-center">
        Pick a year
      </SlideTitle>

      <div className="w-full max-w-[1100px] flex flex-col md:flex-row gap-4 md:gap-6">
        <YearCard
          year={2026}
          label="Movies with Jerry Wrapped"
          posters={posters2026}
          onClick={() => onSelectYear(2026)}
        />
        <YearCard
          year={2025}
          label="Cinema Club Wrapped"
          posters={posters2025}
          onClick={() => onSelectYear(2025)}
        />
      </div>
    </div>
  );
};

export default LandingPage;
