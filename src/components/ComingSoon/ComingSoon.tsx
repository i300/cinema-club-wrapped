import Slide, { SlideTitle } from "../Slide";

interface ComingSoonProps {
  /** The year still in progress */
  year: number;
}

/**
 * ComingSoon - Placeholder for a year that hasn't been wrapped yet
 */
const ComingSoon = ({ year }: ComingSoonProps) => {
  return (
    <div className="w-full h-full flex items-center justify-center px-4">
      <Slide className="flex flex-col items-center justify-center text-center gap-3">
        <SlideTitle className="text-[4rem] md:text-[5.5rem] mb-0!">
          Cinema Club
        </SlideTitle>
        <p className="font-bold italic text-[2rem] md:text-[2.5rem]">{year}</p>
        <p className="text-white/60 max-w-sm">
          Still in production. Come back when the year is in the can.
        </p>
      </Slide>
    </div>
  );
};

export default ComingSoon;
