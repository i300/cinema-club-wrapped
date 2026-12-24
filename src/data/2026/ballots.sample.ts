import type { Ballot } from "../../types";

/**
 * Made-up answers for previewing the poll slides: run the dev server and open
 * it with `?sample-ballots`. Never used in a production build.
 */
export const sampleBallots: Ballot[] = [
  {
    voter: "jerry",
    bestPicture: "You Can See Everything",
    bestPerformance: { actor: "Ryan Gosling", film: "Project Hail Mary" },
    bestOlderFilm: "The Prestige",
  },
  {
    voter: "alex",
    bestPicture: "Project Hail Mary",
    bestPerformance: { actor: "Ryan Gosling", film: "Project Hail Mary" },
    bestOlderFilm: "The Devils",
    recommendation: "Paris, Texas",
  },
  {
    voter: "brenna",
    bestPicture: "Resident Evil",
    bestOlderFilm: "Blow Out",
    recommendation: "Tampopo",
  },
  {
    voter: "michael",
    bestPicture: "You Can See Everything",
    bestPerformance: { actor: "Nathan Fielder" },
    recommendation: "Stalker",
  },
  {
    voter: "nir",
    bestPicture: "Godzilla Minus Zero",
    recommendation: "Playtime",
  },
];
