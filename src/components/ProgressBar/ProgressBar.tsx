import { motion } from 'framer-motion';
import clsx from 'clsx';

interface ProgressBarProps {
  totalSlides: number;
  currentSlide: number;
  inset?: boolean;
  /** "gala" is 2026's gold ticks, placed inside the page frame. */
  variant?: "default" | "gala";
}

const ProgressBar = ({ totalSlides, currentSlide, inset = false, variant = 'default' }: ProgressBarProps) => {
  const gala = variant === 'gala';

  return (
    <div
      className={clsx(
        "fixed left-1/2 -translate-x-1/2 max-w-[900px] flex gap-1.5 z-[1000] max-md:gap-1",
        gala ? "top-9 md:top-[52px]" : "top-6 max-md:top-4",
        // Leave room for the back button in the left gutter
        inset
          ? "w-[calc(100%-9rem)] max-md:w-[calc(100%-8rem)]"
          : "w-[calc(100%-4rem)] max-md:w-[calc(100%-2rem)]"
      )}
    >
      {Array.from({ length: totalSlides }).map((_, index) => (
        <div
          key={index}
          className={clsx(
            "flex-1 overflow-hidden",
            gala ? "h-[2px] bg-leaf/22" : "h-[3px] bg-white/25 rounded-[2px] max-md:h-[2px]"
          )}
        >
          <motion.div
            className={clsx("h-full origin-left", gala ? "bg-leaf" : "bg-white")}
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
