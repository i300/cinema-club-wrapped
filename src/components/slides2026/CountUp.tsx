import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { animate, useReducedMotion } from "framer-motion";

interface CountUpProps {
  /** Where the count starts; above `to`, it counts down. */
  from?: number;
  to: number;
  /** Starts the count when it becomes true. */
  run: boolean;
  /** Seconds to wait before counting. */
  delay?: number;
  /** Turns the current whole number into what's shown. */
  format?: (value: number) => ReactNode;
}

const COUNT_SECONDS = 1;

/** A number that counts from zero (or `from`) to its final value. */
const CountUp = ({
  from = 0,
  to,
  run,
  delay = 0,
  format = (v) => v,
}: CountUpProps) => {
  const reducedMotion = useReducedMotion();
  const [value, setValue] = useState(from);

  useEffect(() => {
    if (!run || reducedMotion) return;
    const controls = animate(from, to, {
      duration: COUNT_SECONDS,
      delay,
      ease: "easeOut",
      onUpdate: (latest) => setValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [run, from, to, delay, reducedMotion]);

  return <>{format(reducedMotion ? to : value)}</>;
};

export default CountUp;
