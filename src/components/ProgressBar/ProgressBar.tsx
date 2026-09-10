import { motion } from 'framer-motion';
import clsx from 'clsx';

interface ProgressBarProps {
  totalSlides: number;
  currentSlide: number;
  inset?: boolean;
}

const ProgressBar = ({ totalSlides, currentSlide, inset = false }: ProgressBarProps) => {
  return (
    <div
      className={clsx(
        "fixed top-6 left-1/2 -translate-x-1/2 max-w-[900px] flex gap-1.5 z-[1000] md:top-6 max-md:top-4 max-md:gap-1",
        // Leave room for the back button in the left gutter
        inset
          ? "w-[calc(100%-9rem)] max-md:w-[calc(100%-8rem)]"
          : "w-[calc(100%-4rem)] max-md:w-[calc(100%-2rem)]"
      )}
    >
      {Array.from({ length: totalSlides }).map((_, index) => (
        <div key={index} className="flex-1 h-[3px] bg-white/25 rounded-[2px] overflow-hidden max-md:h-[2px]">
          <motion.div
            className="h-full bg-white origin-left"
            initial={{ scaleX: 0 }}
            animate={{
              scaleX: index <= currentSlide ? 1 : 0,
              opacity: index < currentSlide ? 1 : index === currentSlide ? 0.9 : 0.3
            }}
            transition={{
              scaleX: { type: "spring", stiffness: 400, damping: 30 },
              opacity: { duration: 0.2 }
            }}
          />
        </div>
      ))}
    </div>
  );
};

export default ProgressBar;
