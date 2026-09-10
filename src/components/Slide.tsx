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
}

export const SlideTitle = ({ children, className }: SlideTitleProps) => {
  return (
    <p
      className={clsx(
        "text-5xl md:text-6xl font-tangerine text-white text-center mb-4 md:mb-8",
        className
      )}
    >
      {children}
    </p>
  );
};
export default Slide;
