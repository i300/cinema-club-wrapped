/**
 * BackButton - Glass button in the top left, aligned with the progress bar
 *
 * @param {Object} props
 * @param {Function} props.onClick - Called when the button is pressed
 */
const BackButton = ({ onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back to year selection"
      className="fixed top-4 left-4 z-[1001] w-9 h-9 flex items-center justify-center rounded-full border border-transparent bg-transparent text-white/70 cursor-pointer transition-colors duration-200 hover:border-white/15 hover:bg-white/10 hover:backdrop-blur-md hover:text-white focus-visible:border-white/15 focus-visible:bg-white/10 focus-visible:backdrop-blur-md focus-visible:text-white focus-visible:outline-none active:border-white/20 active:bg-white/20 active:text-white"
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
