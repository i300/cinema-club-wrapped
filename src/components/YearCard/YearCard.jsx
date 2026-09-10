import { motion } from "framer-motion";

/**
 * YearCard - Translucent glass button for a year, backed by faded movie posters
 *
 * @param {Object} props
 * @param {number} props.year - The year the card leads to
 * @param {string} props.label - Small caption under the year
 * @param {string[]} props.posters - TMDB poster paths for the background collage
 * @param {Function} props.onClick - Called when the card is pressed
 */
const YearCard = ({ year, label, posters, onClick }) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="group relative w-full h-44 md:h-72 md:flex-1 overflow-hidden rounded-3xl border border-white/15 bg-white/8 backdrop-blur-xl shadow-slide cursor-pointer"
    >
      <div
        className="absolute inset-0 flex opacity-30 transition-opacity duration-300 group-hover:opacity-45"
        aria-hidden="true"
      >
        {posters.map((posterPath) => (
          <img
            key={posterPath}
            src={`https://image.tmdb.org/t/p/w342${posterPath}`}
            alt=""
            className="flex-1 h-full object-cover object-center"
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/30" />

      <div className="relative flex h-full flex-col items-center justify-center gap-1">
        <span className="text-6xl md:text-8xl font-bold italic tracking-tight drop-shadow-lg">
          {year}
        </span>
        <span className="text-xs md:text-sm uppercase tracking-[0.35em] text-white/70">
          {label}
        </span>
      </div>
    </motion.button>
  );
};

export default YearCard;
