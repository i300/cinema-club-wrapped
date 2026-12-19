import Slide, { SlideTitle, SlideEyebrow } from "../../Slide";
import CenteredPosters from "../CenteredPosters";
import ScrollableFade from "../../ScrollableFade/ScrollableFade";
import { t } from "../../../i18n";
import Trans from "../../../i18n/Trans";
import { andList, uniquePosters, venueLabel } from "../format";
import type { PersonSlideProps } from "./types";

const OurSpotSlide = ({ person }: PersonSlideProps) => {
  const venues = person.topVenues;
  const labels = venues.map((v) => venueLabel(v.location, person.name));
  const each = venues[0]?.count ?? 0;

  return (
    <Slide className="flex flex-col items-center w-full mx-auto max-sm:h-full">
      <SlideEyebrow>{t("person.spot.eyebrow")}</SlideEyebrow>
      <SlideTitle variant="marquee">
        {t("person.spot.title", { venues: andList(labels) })}
      </SlideTitle>

      <ScrollableFade className="flex flex-col gap-5 w-full max-h-[64vh] max-sm:max-h-none max-sm:flex-1 max-sm:min-h-0">
        {venues.map((venue, i) => {
          const there = person.watches.filter(
            (w) => w.location === venue.location
          );
          return (
            <div key={venue.location} className="flex flex-col gap-2 w-full">
              <p className="text-sm text-mist text-center">
                <Trans
                  k={venues.length > 1 ? "person.spot.countAtVenue" : "person.spot.count"}
                  vars={{ venue: labels[i], count: each, total: person.count }}
                  components={{
                    venue: (
                      <span className="font-marquee uppercase tracking-[0.1em] text-projector" />
                    ),
                    hl: <span className="text-white" />,
                  }}
                />
              </p>
              <CenteredPosters
                movies={uniquePosters(there)}
                itemClassName="w-[calc((100%_-_1.5rem)/4)] sm:w-[calc((100%_-_3.5rem)/8)]"
              />
            </div>
          );
        })}
      </ScrollableFade>
    </Slide>
  );
};

export default OurSpotSlide;
