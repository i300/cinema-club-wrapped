import clsx from "clsx";
import type { ReactNode } from "react";
import "./Slide.css";

interface SlideProps {
  children: ReactNode;
  className?: string;
}

const Slide = ({ children, className = "" }: SlideProps) => {
  return <div className={`w-full max-w-[900px] ${className}`}>{children}</div>;
};

interface SlideTitleProps {
  children: ReactNode;
  className?: string;
  /** "script" is the 2025 Tangerine look; "marquee" is 2026's condensed Oswald. */
  variant?: "script" | "marquee";
}

export const SlideTitle = ({
  children,
  className,
  variant = "script",
}: SlideTitleProps) => {
  return (
    <p
      className={clsx(
        "text-white text-center",
        variant === "script"
          ? "text-5xl md:text-6xl font-tangerine mb-4 md:mb-8"
          : "font-marquee font-semibold uppercase tracking-tight text-3xl md:text-4xl mb-3 md:mb-5",
        className
      )}
    >
      {children}
    </p>
  );
};

interface SlideEyebrowProps {
  children: ReactNode;
  className?: string;
}

/** Small uppercase kicker above a 2026 slide's title. */
export const SlideEyebrow = ({ children, className }: SlideEyebrowProps) => {
  return (
    <p
      className={clsx(
        "font-marquee font-medium uppercase tracking-[0.18em] text-xs md:text-sm text-marquee text-center mb-2",
        className
      )}
    >
      {children}
    </p>
  );
};

export default Slide;
