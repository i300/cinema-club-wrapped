import clsx from "clsx";
import GalaSlide, { GalaAside, GalaLabel, GalaTitle } from "../gala/GalaSlide";
import { t } from "../../i18n";
import { percent } from "./format";
import type { LikedSplit, Stats2026 } from "../../types";

const pct = (s: LikedSplit) =>
  s.count > 0 ? Math.round((s.likedCount / s.count) * 100) : 0;

interface PillarProps {
  label: string;
  split: LikedSplit;
  winner: boolean;
}

/** One side of the comparison: a stepped deco bar filling a ruled frame. */
const Pillar = ({ label, split, winner }: PillarProps) => (
  <div className="flex flex-col items-center gap-3.5">
    <span
      className={clsx(
        "gala-tag pl-3.5 pr-3 pt-1.5 pb-[5px] text-[11px] font-bold uppercase tracking-[0.24em]",
        winner ? "bg-leaf text-ink" : "invisible"
      )}
    >
      {t("soloVsSocial.winner")}
    </span>
    <span
      className={clsx(
        "gala-numeral text-[40px] leading-none",
        winner && "text-champagne"
      )}
    >
      {percent(pct(split))}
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
        className={clsx("gala-steps w-full", winner ? "bg-leaf" : "bg-bronze")}
        style={{ height: `${pct(split)}%` }}
      />
    </div>
    <div className="mt-1.5 text-center">
      <GalaLabel className={clsx(!winner && "text-sand!")}>{label}</GalaLabel>
      <p className="mt-1.5 text-sm">
        {t("soloVsSocial.liked", {
          liked: split.likedCount,
          total: split.count,
        })}
      </p>
    </div>
  </div>
);

const SoloVsSocialSlide = ({ stats }: { stats: Stats2026 }) => {
  const soloPct = pct(stats.solo);
  const socialPct = pct(stats.social);

  return (
    <GalaSlide className="max-w-[640px] gap-7 md:gap-10">
      <div className="flex flex-col items-center gap-2.5">
        <GalaTitle>
          {socialPct > soloPct
            ? t("soloVsSocial.titleCompany")
            : t("soloVsSocial.titleSolo")}
        </GalaTitle>
        <GalaAside>{t("soloVsSocial.subtitle")}</GalaAside>
      </div>

      <div className="grid grid-cols-2 gap-5 w-full max-w-[400px]">
        <Pillar
          label={t("soloVsSocial.solo")}
          split={stats.solo}
          winner={soloPct > socialPct}
        />
        <Pillar
          label={t("soloVsSocial.social")}
          split={stats.social}
          winner={socialPct > soloPct}
        />
      </div>
    </GalaSlide>
  );
};

export default SoloVsSocialSlide;
