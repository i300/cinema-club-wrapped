import { useEffect, useImperativeHandle, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import clsx from "clsx";

interface ScrollableFadeProps {
  children: ReactNode;
  className?: string;
  fadeDistance?: number;
  /** Gives the parent the scrolling element, e.g. to scroll it itself. */
  scrollRef?: RefObject<HTMLDivElement | null>;
}

interface ScrollState {
  isAtTop: boolean;
  isAtBottom: boolean;
  hasOverflow: boolean;
  // Only populated once checkScroll() has run against a mounted element.
  scrollFromTop?: number;
  scrollFromBottom?: number;
  maxScroll?: number;
}

const ScrollableFade = ({
  children,
  className = "",
  fadeDistance = 8,
  scrollRef: parentRef,
}: ScrollableFadeProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(parentRef, () => scrollRef.current!);
  const [scrollState, setScrollState] = useState<ScrollState>({
    isAtTop: true,
    isAtBottom: true,
    hasOverflow: false,
  });

  const checkScroll = () => {
    if (!scrollRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const hasOverflow = scrollHeight > clientHeight;
    const isAtTop = scrollTop <= 1;
    const isAtBottom = scrollTop + clientHeight >= scrollHeight - 1;

    // Calculate scroll distances from top and bottom
    const maxScroll = scrollHeight - clientHeight;
    const scrollFromTop = scrollTop;
    const scrollFromBottom = maxScroll - scrollTop;

    setScrollState({
      isAtTop,
      isAtBottom,
      hasOverflow,
      scrollFromTop,
      scrollFromBottom,
      maxScroll,
    });
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    // Also catch the box changing size on its own, e.g. next to an animation,
    // and its content growing, e.g. once fonts or posters load.
    const observer = new ResizeObserver(checkScroll);
    if (scrollRef.current) {
      observer.observe(scrollRef.current);
      for (const child of scrollRef.current.children) observer.observe(child);
    }
    return () => {
      window.removeEventListener("resize", checkScroll);
      observer.disconnect();
    };
  }, [children]);

  const getMaskImage = () => {
    if (!scrollState.hasOverflow) return "none";

    if (scrollState.isAtTop && scrollState.isAtBottom) {
      return "none";
    }

    const maxFadeDistance = fadeDistance * 2;

    // Exponential easing function for smoother fade
    const easeOutExpo = (t: number) => {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    };

    // Calculate dynamic fade distances with exponential easing, never deeper
    // than what's hidden, so a tiny overflow doesn't dim a whole row.
    // hasOverflow being true means checkScroll() has run, so these are set.
    const topScrollRatio = scrollState.scrollFromTop! / scrollState.maxScroll!;
    const bottomScrollRatio =
      scrollState.scrollFromBottom! / scrollState.maxScroll!;

    const topFadeDistance = scrollState.isAtTop
      ? 0
      : Math.min(
          scrollState.scrollFromTop!,
          easeOutExpo(topScrollRatio) * maxFadeDistance
        );

    const bottomFadeDistance = scrollState.isAtBottom
      ? 0
      : Math.min(
          scrollState.scrollFromBottom!,
          easeOutExpo(bottomScrollRatio) * maxFadeDistance
        );

    if (scrollState.isAtTop) {
      return `linear-gradient(to bottom, black calc(100% - ${bottomFadeDistance}px), transparent)`;
    } else if (scrollState.isAtBottom) {
      return `linear-gradient(to bottom, transparent, black ${topFadeDistance}px)`;
    } else {
      return `linear-gradient(to bottom, transparent, black ${topFadeDistance}px, black calc(100% - ${bottomFadeDistance}px), transparent)`;
    }
  };

  return (
    <div
      ref={scrollRef}
      onScroll={checkScroll}
      className={clsx(
        "overflow-y-auto overflow-x-hidden [touch-action:pan-y]",
        className
      )}
      style={{
        maskImage: getMaskImage(),
        WebkitMaskImage: getMaskImage(),
      }}
    >
      {children}
    </div>
  );
};

export default ScrollableFade;
