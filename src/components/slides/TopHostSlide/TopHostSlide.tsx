import Slide, { SlideTitle } from "../../Slide";
import ProfileImage from "../../ProfileImage/ProfileImage";
import StatCard from "../../StatCard/StatCard";
import PosterGrid from "../../PosterGrid/PosterGrid";
import ScrollableFade from "../../ScrollableFade/ScrollableFade";
import type { StatMovie, Stats, TopHost } from "../../../types";

const TopHostSlide = ({ stats }: { stats: Stats }) => {
  const topHost = stats.topHosts[0];
  if (!topHost) return null;

  const topHostedMovies = stats.movies.filter((m) => m.host === topHost.name);

  const secondPlace: TopHost | undefined = stats.topHosts[1];
  const secondPlaceMovies: StatMovie[] = secondPlace
    ? stats.movies.filter((m) => m.host === secondPlace.name)
    : [];

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideTitle>Most Picked Movies</SlideTitle>

      <ScrollableFade className="flex flex-col gap-2 w-full">
        {/* Top host card */}
        <StatCard className="gap-2 flex-row justify-between!">
          <div className="flex gap-2 items-center justify-center">
            <ProfileImage name={topHost.name} className="w-14 h-14" />
            <p className="text-5xl max-sm:text-4xl font-semibold text-white">
              {topHost.name}
            </p>
          </div>
          <p className="text-xl font-extralight italic">
            {topHost.count} {topHost.count === 1 ? "movie" : "movies"}
          </p>
        </StatCard>
        {topHostedMovies.length > 0 && (
          <PosterGrid movies={topHostedMovies} cols="3" />
        )}

        {/* Second place host card */}
        {secondPlace && (
          <>
            <StatCard secondary className="gap-2 flex-row justify-between!">
              <div className="flex gap-2 items-center justify-center">
                <ProfileImage name={secondPlace.name} className="w-14 h-14" />
                <p className="text-5xl max-sm:text-4xl font-semibold text-white">
                  {secondPlace.name}
                </p>
              </div>
              <p className="text-xl font-extralight italic">
                {secondPlace.count}{" "}
                {secondPlace.count === 1 ? "movie" : "movies"}
              </p>
            </StatCard>
            {secondPlaceMovies.length > 0 && (
              <PosterGrid movies={secondPlaceMovies} cols="3" />
            )}
          </>
        )}
      </ScrollableFade>
    </Slide>
  );
};

export default TopHostSlide;
