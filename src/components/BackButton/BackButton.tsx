interface BackButtonProps {
  /** Called when the button is pressed */
  onClick: () => void;
}

/**
 * BackButton - Glass close (×) button in the top left, aligned with the progress bar.
 * An × rather than a chevron so it doesn't read as another prev/next arrow.
 */
const BackButton = ({ onClick }: BackButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close and return to year selection"
      className="fixed top-4 left-4 md:top-6 md:left-6 z-[1001] w-9 h-9 flex items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-md text-white/80 cursor-pointer transition-colors hover:bg-white/20 hover:text-white"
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
