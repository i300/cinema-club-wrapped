import clsx from "clsx";

interface BackButtonProps {
  /** Called when the button is pressed */
  onClick: () => void;
  /** "gala" is a plain gold × that sits inside the 2026 page frame. */
  variant?: "default" | "gala";
}

/**
 * BackButton - Glass close (×) button in the top left, aligned with the progress bar.
 * An × rather than a chevron so it doesn't read as another prev/next arrow.
 */
const BackButton = ({ onClick, variant = "default" }: BackButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close and return to year selection"
      className={clsx(
        "fixed z-[1001] flex items-center justify-center rounded-full cursor-pointer transition-colors",
        variant === "gala"
          ? "top-[19px] left-[19px] md:top-8 md:left-8 w-9 h-9 md:w-[42px] md:h-[42px] text-leaf hover:text-champagne"
          : "top-4 left-4 md:top-6 md:left-6 w-9 h-9 border border-white/15 bg-white/10 backdrop-blur-md text-white/80 hover:bg-white/20 hover:text-white"
      )}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 6L6 18M6 6l12 12" />
      </svg>
    </button>
  );
};

export default BackButton;
