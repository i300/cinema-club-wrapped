import { useRef } from "react";
import type { RefObject } from "react";
import { useInView, useReducedMotion } from "framer-motion";

/**
 * Plays a slide's reveal once, the first time most of it is on screen. Put
 * `ref` on the slide's wrapper and animate to the finished state when `run` is
 * true. With reduced motion `run` is true from the first render, so anything
 * using `initial={false}` simply starts out finished.
 */
const useReveal = (): {
  ref: RefObject<HTMLDivElement | null>;
  run: boolean;
} => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reducedMotion = useReducedMotion();
  return { ref, run: inView || reducedMotion === true };
};

export default useReveal;
