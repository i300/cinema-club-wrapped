import clsx from "clsx";
import GalaSlide, { GalaTitle } from "../../gala/GalaSlide";
import GalaPoster from "../../gala/GalaPoster";
import { t } from "../../../i18n";
import Trans from "../../../i18n/Trans";
import { uniquePosters, venueLabel } from "../format";
import { venueLogos } from "../venueLogos";
import type { PersonSlideProps } from "./types";

/** The venue's logo, or its name between two rules when there's no art. */
const VenueSign = ({
  location,
  label,
  paired,
}: {
  location: string;
  label: string;
  paired: boolean;
}) => {
  const logo = venueLogos[location];
  if (!logo) {
    return (
      <p
        className={clsx(
          "border-y border-leaf px-4 py-3 font-limelight leading-tight text-champagne text-center",
          paired ? "text-xl" : "text-4xl"
        )}
      >
        {label}
      </p>
    );
  }
  return (
    <img
      src={logo.src}
      alt={label}
      draggable={false}
      className={clsx(paired && "max-w-full max-h-full object-contain")}
      style={paired ? undefined : { width: logo.width }}
    />
  );
};

const OurSpotSlide = ({ person }: PersonSlideProps) => {
  const venues = person.topVenues;
  // A tie shows both venues side by side, each over its own posters.
  const paired = venues.length > 1;

  return (
    <GalaSlide
      className="max-w-[760px] gap-6 md:gap-8"
      header={<GalaTitle>{t("person.spot.title")}</GalaTitle>}
    >
      <div className="flex justify-center gap-5 md:gap-12 w-full">
        {venues.map((venue) => (
          <div
            key={venue.location}
            className="flex-1 min-w-0 flex flex-col items-center gap-5"
          >
            <div
              className={clsx(
                "flex items-center justify-center",
                paired && "h-[120px] md:h-[150px]"
              )}
            >
              <VenueSign
                location={venue.location}
                label={venueLabel(venue.location, person.name)}
                paired={paired}
              />
            </div>
            <p
              className={clsx(
                "font-bodoni italic text-sand text-center",
                paired ? "text-base" : "text-xl"
              )}
            >
              <Trans
                k="person.spot.count"
                vars={{ count: venue.count, total: person.count }}
                components={{
                  hl: <span className="not-italic font-bold text-cream" />,
                }}
              />
            </p>
            <div className="flex flex-wrap justify-center gap-2 w-full">
              {uniquePosters(
                person.watches.filter((w) => w.location === venue.location)
              ).map((movie) => (
                <GalaPoster
                  key={movie.title}
                  movie={movie}
                  className={paired ? "w-16" : "w-[72px] md:w-24"}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </GalaSlide>
  );
};

export default OurSpotSlide;
