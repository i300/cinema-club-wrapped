interface BackButtonProps {
  /** Called when the button is pressed */
  onClick: () => void;
}

/**
 * BackButton - Glass button in the top left, aligned with the progress bar
 */
const BackButton = ({ onClick }: BackButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back to year selection"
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
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
  );
};

export default BackButton;
