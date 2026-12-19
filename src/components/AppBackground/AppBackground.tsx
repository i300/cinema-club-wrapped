import { useEffect } from "react";
import { motion } from "framer-motion";

const THEMES: Record<string, string> = {
  landing: "theme-landing",
  2025: "theme-2025",
  2026: "theme-2026",
};

interface AppBackgroundProps {
  /** Key of the active theme ("landing", 2025, 2026) */
  theme: string | number;
}

/**
 * AppBackground - Full screen background that cross-fades between year
 * themes, and keeps the page color (and so the browser's bars) in step.
 */
const AppBackground = ({ theme }: AppBackgroundProps) => {
  useEffect(() => {
    // The page color itself lives in index.css as --page-<theme>.
    const key = String(theme) in THEMES ? String(theme) : "landing";
    const root = document.documentElement;
    root.style.setProperty("--page-bg", `var(--page-${key})`);
    const color = getComputedStyle(root).getPropertyValue(`--page-${key}`);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", color.trim());
  }, [theme]);

  // Absolute, not fixed: Safari colors its bars from a fixed element touching
  // the screen edge, and would pick the first (landing) layer even when it is
  // faded out.
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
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
