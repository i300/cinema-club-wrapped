import clsx from "clsx";
import type { ReactNode } from "react";
import ScrollableFade from "../ScrollableFade/ScrollableFade";

interface GalaSlideProps {
  children: ReactNode;
  /** Extra classes for the content column (gaps, max width). */
  className?: string;
  /** Classes placing the sunburst behind the title (e.g. "-top-[300px]"). */
  sunburst?: string;
  /**
   * Pin the column to the screen's height so a `flex-1 min-h-0` child can
   * scroll on its own. Otherwise the whole column scrolls when it's too tall.
   */
  fill?: boolean;
}

/**
 * Layout for one 2026 slide: a centered column inside the gold frame. Content
 * starts at the top on phones and is centered vertically on larger screens.
 */
const GalaSlide = ({
  children,
  className,
  sunburst,
  fill = false,
}: GalaSlideProps) => (
  <div className="relative w-full h-full overflow-hidden text-cream font-josefin">
    {sunburst && (
      <div className={clsx("gala-sunburst", sunburst)} aria-hidden="true" />
    )}
    <ScrollableFade className="relative w-full h-full">
      <div
        className={clsx(
          "mx-auto w-full flex flex-col items-center px-4 pt-[50px] pb-3 md:pt-16 md:pb-8",
          fill ? "h-full min-h-[600px]" : "min-h-full md:justify-center",
          className
        )}
      >
        {children}
      </div>
    </ScrollableFade>
  </div>
);

interface TextProps {
  children: ReactNode;
  className?: string;
}

export const GalaTitle = ({ children, className }: TextProps) => (
  <h2
    className={clsx(
      "font-limelight text-[30px] md:text-[44px] leading-[1.1] text-champagne text-center text-balance",
      className
    )}
  >
    {children}
  </h2>
);

/** Small spaced-out capitals above or below something. */
export const GalaLabel = ({ children, className }: TextProps) => (
  <p
    className={clsx(
      "font-josefin font-semibold uppercase text-[11px] tracking-[0.2em] text-leaf",
      className
    )}
  >
    {children}
  </p>
);

/** Italic Bodoni line under a title. */
export const GalaAside = ({ children, className }: TextProps) => (
  <p
    className={clsx(
      "font-bodoni italic text-base leading-snug text-sand text-center",
      className
    )}
  >
    {children}
  </p>
);

/** A big number over a caption, ruled above and below when used in a row. */
export const GalaStat = ({
  value,
  label,
  className,
}: {
  value: ReactNode;
  label: ReactNode;
  className?: string;
}) => (
  <div className={clsx("px-1.5 py-3 text-center", className)}>
    <p className="gala-numeral text-[28px] leading-none whitespace-nowrap">
      {value}
    </p>
    <p className="mt-2 text-xs tracking-[0.04em] text-sand">{label}</p>
  </div>
);

export default GalaSlide;
