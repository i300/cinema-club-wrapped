import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent, PointerEvent as ReactPointerEvent } from "react";
import clsx from "clsx";
import ProfileImage from "../ProfileImage/ProfileImage";
import { t } from "../../i18n";

/** Horizontal distance between avatar centers, in px. */
const SLOT = 136;
/** Rendered size of the centered avatar; everything else is scaled down from it. */
const AVATAR = 140;
/** How long after the last scroll event the carousel counts as settled. */
const SETTLE_MS = 160;

/** Size of an avatar `distance` slots from the center (0 = centered). */
const scaleFor = (distance: number) => Math.max(0.35, 1 - 0.43 * distance);

/** Opacity while scrolling: neighbors fade out completely with distance. */
const scrollingOpacityFor = (distance: number) =>
  Math.max(0, 1 - 0.3 * distance);

/** Fades avatars to fully transparent toward the carousel's edges. */
const EDGE_FADE =
  "linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%)";

const displayName = (name: string) =>
  name.charAt(0).toUpperCase() + name.slice(1);

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface PersonPickerProps {
  /** Lowercase first names, in carousel order. */
  people: string[];
  /** Called with the chosen name when the viewer confirms. */
  onSelect: (name: string) => void;
}

/**
 * PersonPicker - "Who are you?" screen for the 2026 deck. A horizontal,
 * scroll-snapped avatar carousel kept in sync with a native dropdown.
 *
 * At rest only the centered avatar and the arrows show. While scrolling the
 * neighbors fade in, and each avatar grows as it nears the center. The arrows
 * hide only for hand-driven scrolling (swipe, drag, wheel), not for scrolls
 * the arrows, dropdown or keys start.
 * Swipe (touch), drag (mouse), wheel, arrow buttons and arrow keys all scroll.
 */
const PersonPicker = ({ people, onSelect }: PersonPickerProps) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const settleTimer = useRef<number | undefined>(undefined);
  const frame = useRef<number | undefined>(undefined);
  const touching = useRef(false);
  const drag = useRef<{
    startX: number;
    startScroll: number;
    /** True once the mouse has moved far enough to count as a drag. */
    active: boolean;
  } | null>(null);
  const scrollingRef = useRef(false);
  /** True while a scroll started by an arrow, the dropdown or a key is in flight. */
  const programmatic = useRef(false);

  const [index, setIndex] = useState(0);
  /** The viewer is scrolling by hand; hides the arrows. */
  const [gesture, setGesture] = useState(false);

  const lastIndex = people.length - 1;

  /** Write each avatar's scale/opacity straight to the DOM (runs per frame). */
  const paint = useCallback(() => {
    frame.current = undefined;
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const position = scroller.scrollLeft / SLOT;
    itemRefs.current.forEach((item, i) => {
      if (!item) return;
      const distance = Math.abs(i - position);
      const visible = scrollingRef.current || distance < 0.5;
      item.style.transform = `scale(${scaleFor(distance)})`;
      item.style.opacity = String(
        scrollingRef.current ? scrollingOpacityFor(distance) : visible ? 1 : 0
      );
      // Faded-out avatars shouldn't catch clicks.
      item.style.pointerEvents = visible ? "auto" : "none";
      item.style.zIndex = String(100 - Math.round(distance * 10));
    });

    setIndex(Math.min(lastIndex, Math.max(0, Math.round(position))));
  }, [lastIndex]);

  const schedulePaint = useCallback(() => {
    if (frame.current === undefined) {
      frame.current = requestAnimationFrame(paint);
    }
  }, [paint]);

  /** Neighbors visible (any scroll in motion) or not. */
  const setScrollingState = useCallback(
    (value: boolean) => {
      scrollingRef.current = value;
      schedulePaint();
    },
    [schedulePaint]
  );

  /** The viewer took over scrolling by hand: show neighbors, hide arrows. */
  const startGesture = useCallback(() => {
    programmatic.current = false;
    setGesture(true);
    if (!scrollingRef.current) setScrollingState(true);
  }, [setScrollingState]);

  /** Settle once scrolling stops — unless a finger or mouse is still down. */
  const scheduleSettle = useCallback(() => {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      if (touching.current || drag.current) return;
      programmatic.current = false;
      setGesture(false);
      setScrollingState(false);
    }, SETTLE_MS);
  }, [setScrollingState]);

  const handleScroll = () => {
    // Native scrolling we didn't start (e.g. a trackpad swipe) is a gesture.
    if (!programmatic.current) setGesture(true);
    if (!scrollingRef.current) setScrollingState(true);
    schedulePaint();
    scheduleSettle();
  };

  const scrollToIndex = useCallback(
    (target: number) => {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const left = Math.min(lastIndex, Math.max(0, target)) * SLOT;
      // Already there: no scroll events will fire to clear the flag.
      if (Math.abs(scroller.scrollLeft - left) < 1) return;
      programmatic.current = true;
      scroller.scrollTo({
        left,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    },
    [lastIndex]
  );

  // Initial paint, and repaint on resize (centering padding changes).
  useLayoutEffect(() => {
    paint();
    window.addEventListener("resize", schedulePaint);
    return () => {
      window.removeEventListener("resize", schedulePaint);
      window.clearTimeout(settleTimer.current);
      if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    };
  }, [paint, schedulePaint]);

  // Arrow keys step through people; Enter confirms.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollToIndex(index + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToIndex(index - 1);
      } else if (e.key === "Enter" && e.target === document.body) {
        onSelect(people[index]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [index, onSelect, people, scrollToIndex]);

  // A vertical mouse wheel steps one person per notch-burst. Non-passive so
  // the page doesn't also try to scroll.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let accumulated = 0;
    let locked = false;
    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) {
        // Horizontal trackpad swipe: let it scroll natively, as a gesture.
        if (e.deltaX !== 0) startGesture();
        return;
      }
      e.preventDefault();
      if (locked) return;
      accumulated += e.deltaY;
      if (Math.abs(accumulated) < 40) return;
      const current = Math.round(scroller.scrollLeft / SLOT);
      scrollToIndex(current + Math.sign(accumulated));
      setGesture(true);
      accumulated = 0;
      locked = true;
      window.setTimeout(() => (locked = false), 280);
    };
    scroller.addEventListener("wheel", handleWheel, { passive: false });
    return () => scroller.removeEventListener("wheel", handleWheel);
  }, [scrollToIndex, startGesture]);

  // Mouse drag (touch already scrolls natively). It only becomes a drag once
  // the mouse moves a few px, so a plain click on an avatar still lands. Snap
  // is suspended while dragging so the scroller follows the cursor.
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !scrollerRef.current)
      return;
    drag.current = {
      startX: e.clientX,
      startScroll: scrollerRef.current.scrollLeft,
      active: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const scroller = scrollerRef.current;
    if (!drag.current || !scroller) return;
    const dx = e.clientX - drag.current.startX;
    if (!drag.current.active) {
      if (Math.abs(dx) < 5) return;
      drag.current.active = true;
      scroller.style.scrollSnapType = "none";
      e.currentTarget.setPointerCapture(e.pointerId);
      startGesture();
    }
    scroller.scrollLeft = drag.current.startScroll - dx;
  };

  const handlePointerUp = () => {
    const scroller = scrollerRef.current;
    const wasDragging = drag.current?.active;
    drag.current = null;
    if (!wasDragging || !scroller) return;
    scrollToIndex(Math.round(scroller.scrollLeft / SLOT));
    // Re-enable snapping after the smooth scroll has had time to land.
    window.setTimeout(() => (scroller.style.scrollSnapType = ""), 350);
    scheduleSettle();
  };

  const handleSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
    scrollToIndex(people.indexOf(e.target.value));
  };

  if (people.length === 0) return null;

  const current = people[index];

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-6 md:gap-8 px-4 pb-8 select-none">
      <div className="flex flex-col items-center text-center gap-2">
        <p className="font-marquee uppercase tracking-[0.16em] text-xs md:text-sm text-projector">
          {t("picker.eyebrow")}
        </p>
        <h1 className="font-marquee font-semibold uppercase tracking-tight text-4xl md:text-5xl text-white">
          {t("picker.title")}
        </h1>
      </div>

      {/* Carousel row, inset from the screen edges; arrows sit at its ends. */}
      <div className="relative w-full max-w-[640px]">
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          onTouchStart={() => {
            touching.current = true;
            startGesture();
          }}
          onTouchEnd={() => {
            touching.current = false;
            scheduleSettle();
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="no-scrollbar flex overflow-x-auto snap-x snap-mandatory cursor-grab active:cursor-grabbing"
          style={{
            height: AVATAR + 24,
            // Pad so the first and last avatars can reach the center.
            paddingInline: `calc(50% - ${SLOT / 2}px)`,
            maskImage: EDGE_FADE,
            WebkitMaskImage: EDGE_FADE,
          }}
          role="listbox"
          aria-label={t("picker.carouselLabel")}
          aria-activedescendant={`person-${current}`}
        >
          {people.map((name, i) => (
            <div
              key={name}
              id={`person-${name}`}
              role="option"
              aria-selected={i === index}
              className="snap-center shrink-0 flex items-center justify-center"
              style={{ width: SLOT }}
            >
              <div
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                className="shrink-0 transition-opacity duration-300 ease-out will-change-transform"
                style={{ width: AVATAR, height: AVATAR }}
                onClick={() => i !== index && scrollToIndex(i)}
              >
                <ProfileImage
                  name={name}
                  className="w-full h-full pointer-events-none"
                />
              </div>
            </div>
          ))}
        </div>

        <ArrowButton
          direction="left"
          hidden={gesture || index === 0}
          onClick={() => scrollToIndex(index - 1)}
        />
        <ArrowButton
          direction="right"
          hidden={gesture || index === lastIndex}
          onClick={() => scrollToIndex(index + 1)}
        />
      </div>

      <div className="w-full max-w-[280px] flex flex-col gap-3">
        <label className="relative">
          <span className="sr-only">{t("picker.selectLabel")}</span>
          <select
            value={current}
            onChange={handleSelectChange}
            className="w-full appearance-none rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md px-5 py-3 pr-11 text-center font-marquee text-xl uppercase tracking-[0.08em] text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-projector"
          >
            {people.map((name) => (
              <option key={name} value={name} className="text-black">
                {displayName(name)}
              </option>
            ))}
          </select>
          <svg
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/70"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </label>

        <button
          type="button"
          onClick={() => onSelect(current)}
          className="w-full rounded-2xl bg-projector px-5 py-3 font-marquee text-lg font-semibold uppercase tracking-[0.12em] text-black cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]"
        >
          {t("picker.confirm")}
        </button>
      </div>
    </div>
  );
};

interface ArrowButtonProps {
  direction: "left" | "right";
  hidden: boolean;
  onClick: () => void;
}

const ArrowButton = ({ direction, hidden, onClick }: ArrowButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={t(direction === "left" ? "picker.previous" : "picker.next")}
    tabIndex={hidden ? -1 : 0}
    className={clsx(
      "absolute top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-md text-white/80 cursor-pointer transition-opacity duration-300 hover:bg-white/20 hover:text-white",
      direction === "left" ? "left-0" : "right-0",
      hidden ? "opacity-0 pointer-events-none" : "opacity-100"
    )}
  >
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
    </svg>
  </button>
);

export default PersonPicker;
