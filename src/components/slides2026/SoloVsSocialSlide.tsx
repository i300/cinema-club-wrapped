import { useEffect, useState } from "react";
import clsx from "clsx";
import { animate, motion, useReducedMotion } from "framer-motion";
import GalaSlide, { GalaAside, GalaLabel, GalaTitle } from "../gala/GalaSlide";
import { t } from "../../i18n";
import { percent } from "./format";
import useReveal from "./useReveal";
import type { LikedSplit, Stats2026 } from "../../types";

const pct = (s: LikedSplit) =>
  s.count > 0 ? Math.round((s.likedCount / s.count) * 100) : 0;

/** Seconds before the bars start, and for the taller one to finish. */
const RISE_DELAY = 0.4;
const RISE_SECONDS = 2;

/** Fades in once the bars have settled. */
const revealed = (done: boolean) => ({
  initial: false,
  animate: { opacity: done ? 1 : 0 },
  transition: { duration: 0.5 },
});

interface PillarProps {
  label: string;
  split: LikedSplit;
  winner: boolean;
  /** How far the bars have risen, in percent; this one stops at its share. */
  level: number;
  /** Both bars have stopped, so the winner can be shown. */
  done: boolean;
}

/** One side of the comparison: a stepped deco bar filling a ruled frame. */
const Pillar = ({ label, split, winner, level, done }: PillarProps) => {
  const shown = Math.min(level, pct(split));
  const crowned = winner && done;

  return (
    <div className="flex flex-col items-center gap-3.5">
      <motion.span
        {...revealed(done)}
        className={clsx(
          "gala-tag pl-3.5 pr-3 pt-1.5 pb-[5px] text-[11px] font-bold uppercase tracking-[0.24em]",
          winner ? "bg-leaf text-ink" : "invisible"
        )}
      >
        {t("soloVsSocial.winner")}
      </motion.span>
      <span
        className={clsx(
          "gala-numeral text-[40px] leading-none transition-colors duration-500",
          crowned && "text-champagne"
        )}
      >
        {percent(Math.round(shown))}
      </span>
      <div
        className="w-[104px] h-[clamp(180px,36dvh,300px)] p-[5px] flex items-end border border-leaf/50 outline-1 outline-offset-4 outline-leaf/20 bg-panel"
        style={{
          // Quarter marks.
          backgroundImage:
            "repeating-linear-gradient(to top, transparent 0 calc(25% - 1px), rgb(217 182 106 / 0.2) calc(25% - 1px) 25%)",
        }}
      >
        <div
          className={clsx(
            "gala-steps w-full transition-colors duration-500",
            crowned ? "bg-leaf" : "bg-bronze"
          )}
          style={{ height: `${shown}%` }}
        />
      </div>
      <div className="mt-1.5 text-center">
        <GalaLabel
          className={clsx(
            "transition-colors duration-500",
            !crowned && "text-sand!"
          )}
        >
          {label}
        </GalaLabel>
        <motion.p className="mt-1.5 text-sm" {...revealed(done)}>
          {t("soloVsSocial.liked", {
            liked: split.likedCount,
            total: split.count,
          })}
        </motion.p>
      </div>
    </div>
  );
};

/**
 * How often Jerry liked a movie alone vs. in company. Plays once: both bars
 * rise at the same pace, the lower share stops first, and the title and
 * "Winner" tag wait until the other one stops too.
 */
const SoloVsSocialSlide = ({ stats }: { stats: Stats2026 }) => {
  const soloPct = pct(stats.solo);
  const socialPct = pct(stats.social);
  const top = Math.max(soloPct, socialPct);

  const { ref, run } = useReveal();
  const reducedMotion = useReducedMotion();
  const [risen, setRisen] = useState(0);
  const level = reducedMotion ? top : risen;
  const done = level >= top;

  useEffect(() => {
    if (!run || reducedMotion) return;
    const controls = animate(0, top, {
      duration: RISE_SECONDS,
      delay: RISE_DELAY,
      ease: "easeInOut",
      onUpdate: setRisen,
    });
    return () => controls.stop();
  }, [run, top, reducedMotion]);

  return (
    <div ref={ref} className="w-full h-full">
      <GalaSlide
        className="max-w-[640px] gap-7 md:gap-10"
        header={
          <div className="flex flex-col items-center gap-2.5">
            <motion.div {...revealed(done)}>
              <GalaTitle>
                {socialPct > soloPct
                  ? t("soloVsSocial.titleCompany")
                  : t("soloVsSocial.titleSolo")}
              </GalaTitle>
            </motion.div>
            <GalaAside>{t("soloVsSocial.subtitle")}</GalaAside>
          </div>
        }
      >
        <div className="grid grid-cols-2 gap-5 w-full max-w-[400px]">
          <Pillar
            label={t("soloVsSocial.solo")}
            split={stats.solo}
            winner={soloPct > socialPct}
            level={level}
            done={done}
          />
          <Pillar
            label={t("soloVsSocial.social")}
            split={stats.social}
            winner={socialPct > soloPct}
            level={level}
            done={done}
          />
        </div>
      </GalaSlide>
    </div>
  );
};

export default SoloVsSocialSlide;
