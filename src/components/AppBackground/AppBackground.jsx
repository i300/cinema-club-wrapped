import { motion } from "framer-motion";

const THEMES = {
  landing: "theme-landing",
  2025: "theme-2025",
  2026: "theme-2026",
};

/**
 * AppBackground - Full screen background that cross-fades between year themes
 *
 * @param {Object} props
 * @param {string|number} props.theme - Key of the active theme ("landing", 2025, 2026)
 */
const AppBackground = ({ theme }) => {
  return (
    <div className="fixed inset-0 pointer-events-none" aria-hidden="true">
      {Object.entries(THEMES).map(([key, className]) => (
        <motion.div
          key={key}
          className={`absolute inset-0 ${className}`}
          initial={false}
          animate={{ opacity: String(theme) === key ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
};

export default AppBackground;
