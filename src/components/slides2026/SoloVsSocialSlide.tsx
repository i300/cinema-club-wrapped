import Slide, { SlideTitle, SlideEyebrow } from "../Slide";
import StatCard from "../StatCard/StatCard";
import type { LikedSplit, Stats2026 } from "../../types";

const pct = (s: LikedSplit) =>
  s.count > 0 ? Math.round((s.likedCount / s.count) * 100) : 0;

const SoloVsSocialSlide = ({ stats }: { stats: Stats2026 }) => {
  const soloPct = pct(stats.solo);
  const socialPct = pct(stats.social);
  const companyHelps = socialPct > soloPct;

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>taste check</SlideEyebrow>
      <SlideTitle variant="marquee">
        {companyHelps
          ? "Company makes the movie better"
          : "Solo watches held up better"}
      </SlideTitle>

      <div className="flex flex-col sm:flex-row gap-2 w-full">
        <StatCard className="gap-1">
          <p className="font-marquee text-5xl md:text-6xl font-semibold text-white">
            {soloPct}%
          </p>
          <p className="text-sm text-mist">
            liked watching solo &mdash; {stats.solo.likedCount} of{" "}
            {stats.solo.count}
          </p>
        </StatCard>
        <StatCard secondary className="gap-1">
          <p className="font-marquee text-5xl md:text-6xl font-semibold text-projector">
            {socialPct}%
          </p>
          <p className="text-sm text-mist">
            liked watching with others &mdash; {stats.social.likedCount} of{" "}
            {stats.social.count}
          </p>
        </StatCard>
      </div>
    </Slide>
  );
};

export default SoloVsSocialSlide;
