import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { animate, useReducedMotion } from "framer-motion";

interface CountUpProps {
  to: number;
  /** Starts the count when it becomes true. */
  run: boolean;
  /** Seconds to wait before counting. */
  delay?: number;
  /** Turns the current whole number into what's shown. */
  format?: (value: number) => ReactNode;
}

const COUNT_SECONDS = 1;

/** A number that counts from zero up to its final value. */
const CountUp = ({ to, run, delay = 0, format = (v) => v }: CountUpProps) => {
  const reducedMotion = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!run || reducedMotion) return;
    const controls = animate(0, to, {
      duration: COUNT_SECONDS,
      delay,
      ease: "easeOut",
      onUpdate: (latest) => setValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [run, to, delay, reducedMotion]);

  return <>{format(reducedMotion ? to : value)}</>;
};

export default CountUp;
