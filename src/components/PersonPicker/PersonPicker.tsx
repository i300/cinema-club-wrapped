import { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import type { MotionValue, PanInfo } from "framer-motion";
import clsx from "clsx";
import GalaFrame from "../gala/GalaFrame";
import Medallion from "../gala/Medallion";
import { GalaAside, GalaLabel } from "../gala/GalaSlide";
import { displayName } from "../slides2026/format";
import { t } from "../../i18n";

/** Horizontal distance between medallion centers, in px. */
const SLOT = 125;
/** Size of the centered medallion; its neighbors are scaled down from it. */
const SIZE = 176;
const NEIGHBOR_SCALE = 68 / SIZE;
const NEIGHBOR_OPACITY = 0.45;
/** How long the ticket takes to tear before the deck opens (see index.css). */
const TEAR_MS = 850;

const mod = (value: number, n: number) => ((value % n) + n) % n;

/**
 * Signed distance from the center to person `i`, the short way around the
 * loop, so the first and last people sit next to each other.
 */
const offsetOf = (i: number, position: number, n: number) => {
  const distance = mod(i - position, n);
  return distance > n / 2 ? distance - n : distance;
};

const scaleFor = (offset: number) =>
  Math.max(NEIGHBOR_SCALE, 1 - (1 - NEIGHBOR_SCALE) * Math.abs(offset));

/** Full in the center, dim one slot away, gone before the loop wraps. */
const opacityFor = (offset: number) => {
  const distance = Math.abs(offset);
  return distance <= 1
    ? 1 - (1 - NEIGHBOR_OPACITY) * distance
    : Math.max(0, NEIGHBOR_OPACITY * (1 - (distance - 1) / 0.7));
};

interface CarouselItemProps {
  name: string;
  index: number;
  count: number;
  position: MotionValue<number>;
  onPick: (index: number) => void;
}

const CarouselItem = ({
  name,
  index,
  count,
  position,
  onPick,
}: CarouselItemProps) => {
  const offset = useTransform(position, (p) => offsetOf(index, p, count));
  const x = useTransform(offset, (o) => o * SLOT);
  const scale = useTransform(offset, scaleFor);
  const opacity = useTransform(offset, opacityFor);
  const zIndex = useTransform(offset, (o) => 10 - Math.round(Math.abs(o) * 2));
  // Faded-out medallions shouldn't catch clicks.
  const pointerEvents = useTransform(opacity, (o) => (o > 0 ? "auto" : "none"));

  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      style={{
        width: SIZE,
        height: SIZE,
        marginLeft: -SIZE / 2,
        marginTop: -SIZE / 2,
        x,
        scale,
        opacity,
        zIndex,
        pointerEvents,
      }}
      onClick={() => onPick(index)}
    >
      <Medallion name={name} className="w-full h-full p-[7px]" />
    </motion.div>
  );
};

interface PersonPickerProps {
  /** Lowercase first names, in carousel order. */
  people: string[];
  /** Called with the chosen name once the ticket has torn. */
  onSelect: (name: string) => void;
}

/**
 * PersonPicker - "Who are you?" screen for the 2026 deck. A looping carousel
 * of medallions, moved by swiping, the arrows, the arrow keys or a click on a
 * neighbor. Confirming tears the stub off the ticket, then opens the deck.
 */
const PersonPicker = ({ people, onSelect }: PersonPickerProps) => {
  const count = people.length;
  const reducedMotion = useReducedMotion();
  /** Unbounded carousel position; `mod count` gives the person. */
  const position = useMotionValue(0);
  const target = useRef(0);
  const panStart = useRef(0);
  const panned = useRef(false);
  const tearTimer = useRef<number | undefined>(undefined);

  const [index, setIndex] = useState(0);
  const [torn, setTorn] = useState(false);

  useMotionValueEvent(position, "change", (p) =>
    setIndex(mod(Math.round(p), count))
  );

  useEffect(() => () => window.clearTimeout(tearTimer.current), []);

  const goTo = useCallback(
    (next: number) => {
      if (torn) return;
      target.current = next;
      if (reducedMotion) {
        position.set(next);
      } else {
        animate(position, next, {
          type: "spring",
          stiffness: 260,
          damping: 34,
          // Otherwise a fast swipe's speed carries it past several people.
          velocity: 0,
        });
      }
    },
    [position, reducedMotion, torn]
  );

  const step = useCallback(
    (by: number) => {
      if (count > 1) goTo(target.current + by);
    },
    [count, goTo]
  );

  const confirm = useCallback(() => {
    if (torn) return;
    // Where the carousel is heading, in case it's still moving.
    const name = people[mod(target.current, count)];
    if (reducedMotion) {
      onSelect(name);
      return;
    }
    setTorn(true);
    tearTimer.current = window.setTimeout(() => onSelect(name), TEAR_MS);
  }, [count, onSelect, people, reducedMotion, torn]);

  // Arrow keys step through people; Enter confirms.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "Enter" && e.target === document.body) {
        confirm();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirm, step]);

  // Not onPanStart: framer-motion calls that after the first onPan.
  const handlePointerDown = () => {
    panned.current = false;
    panStart.current = position.get();
  };

  const handlePan = (_: PointerEvent, info: PanInfo) => {
    if (torn || count < 2) return;
    if (!panned.current) {
      panned.current = true;
      position.stop();
    }
    position.set(panStart.current - info.offset.x / SLOT);
  };

  const handlePanEnd = (_: PointerEvent, info: PanInfo) => {
    if (count < 2) return;
    // A quick flick carries on to the next person, but never further.
    const flick = Math.max(-0.5, Math.min(0.5, -info.velocity.x / 1000));
    goTo(Math.round(position.get() + flick));
  };

  const pick = (i: number) => {
    // The click that ends a swipe isn't a choice.
    if (panned.current) return;
    goTo(target.current + Math.round(offsetOf(i, target.current, count)));
  };

  if (count === 0) return null;

  return (
    <div className="relative w-full h-full overflow-hidden text-cream font-josefin select-none">
      <div className="gala-sunburst -top-[130px] md:-top-[60px]" aria-hidden="true" />
      <GalaFrame />

      <div className="absolute inset-[18px] md:inset-[26px] overflow-x-hidden overflow-y-auto no-scrollbar">
        <div className="min-h-full flex flex-col items-center md:justify-center gap-[clamp(14px,4dvh,34px)] px-3.5 pt-[clamp(44px,7dvh,58px)] pb-5">
          <div className="flex flex-col items-center gap-3.5 text-center">
            <GalaLabel className="tracking-[0.26em]!">{t("picker.eyebrow")}</GalaLabel>
            <svg width="140" height="10" viewBox="0 0 140 10" className="text-leaf" aria-hidden="true">
              <path d="M0 5H58M82 5H140" stroke="currentColor" />
              <path d="M70 0L75 5L70 10L65 5Z" fill="currentColor" />
              <circle cx="54" cy="5" r="1.5" fill="currentColor" />
              <circle cx="86" cy="5" r="1.5" fill="currentColor" />
            </svg>
            <h1 className="font-limelight text-[clamp(36px,11.2vw,46px)] md:text-[60px] leading-none whitespace-nowrap tracking-[0.02em] text-champagne">
              {t("picker.title")}
            </h1>
            <GalaAside>{t("picker.tagline")}</GalaAside>
          </div>

          <motion.div
            className="relative w-full max-w-[420px] h-[190px] shrink-0 cursor-grab active:cursor-grabbing touch-pan-y"
            onPointerDown={handlePointerDown}
            onPan={handlePan}
            onPanEnd={handlePanEnd}
            aria-hidden="true"
          >
            {people.map((name, i) => (
              <CarouselItem
                key={name}
                name={name}
                index={i}
                count={count}
                position={position}
                onPick={pick}
              />
            ))}
          </motion.div>

          <div
            role="group"
            aria-label={t("picker.carouselLabel")}
            className="flex items-center justify-center gap-3.5 w-full"
          >
            <ArrowButton direction="left" disabled={count < 2} onClick={() => step(-1)} />
            <div className="flex-1 max-w-[190px] h-14 border-y border-leaf flex flex-col items-center justify-center">
              <span className="text-[11px] leading-none tracking-[0.28em] uppercase text-sand">
                {t("picker.admitOne")}
              </span>
              <span
                className="mt-1 font-limelight text-2xl leading-none tracking-[0.06em]"
                aria-live="polite"
              >
                {displayName(people[index])}
              </span>
            </div>
            <ArrowButton direction="right" disabled={count < 2} onClick={() => step(1)} />
          </div>

          <button
            type="button"
            onClick={confirm}
            className={clsx(
              "flex w-[250px] h-[54px] shrink-0 cursor-pointer font-josefin text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne",
              torn && "ticket-torn"
            )}
          >
            <span className="ticket-main flex-1 flex items-center justify-center bg-leaf pt-0.5 text-[15px] font-bold uppercase tracking-[0.22em]">
              {t("picker.confirm")}
            </span>
            <span
              className="ticket-stub w-14 flex items-center justify-center bg-leaf border-l-2 border-dashed border-ink"
              aria-hidden="true"
            >
              <Chevron path="M5 12h14M13 6l6 6-6 6" size={20} />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

const Chevron = ({ path, size = 18 }: { path: string; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={path} />
  </svg>
);

interface ArrowButtonProps {
  direction: "left" | "right";
  disabled: boolean;
  onClick: () => void;
}

const ArrowButton = ({ direction, disabled, onClick }: ArrowButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={t(direction === "left" ? "picker.previous" : "picker.next")}
    className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full border border-leaf/50 bg-ink text-champagne cursor-pointer transition-colors hover:bg-[#1c1810] disabled:opacity-40"
  >
    <Chevron path={direction === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
  </button>
);

export default PersonPicker;
