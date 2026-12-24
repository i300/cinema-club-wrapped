import type { Ballot } from "../../types";

/**
 * Answers to the year-end poll, one entry per person, Jerry included. The
 * three poll slides stay out of the deck until there are answers to show:
 *
 * - "And the award goes to…" needs a `bestPicture` from Jerry. A viewer who
 *   hasn't answered sees only Jerry's winners.
 * - "The Best Picture race" needs a `bestPicture` from two or more friends.
 * - "Coming attractions" needs a `recommendation` from any friend.
 *
 * Write film titles as they appear in the diary CSV, so posters already in the
 * cache are reused, then run `npm run fetch-tmdb-2026` for the rest.
 *
 * Example:
 *   {
 *     voter: "alex",
 *     bestPicture: "Arrival",
 *     bestPerformance: { actor: "Amy Adams", film: "Arrival" },
 *     bestOlderFilm: "Fargo",
 *     recommendation: "Paris, Texas",
 *   },
 */
export const ballots: Ballot[] = [
  {
    voter: "jerry",
    bestPicture: "You Can See Everything",
    bestPerformance: { actor: "Tom Cruise", film: "Digger" },
    bestOlderFilm: "The Prestige",
  },
  {
    voter: "alex",
    bestPicture: "Project Hail Mary",
    bestPerformance: { actor: "Tom Cruise", film: "Digger" },
    bestOlderFilm: "Interstellar",
    recommendation: "The Mask",
  },
  {
    voter: "brenna",
    bestPicture: "You Can See Everything",
    bestPerformance: { actor: "Zendaya", film: "The Drama" },
    bestOlderFilm: "A Bride for Rip Van Winkle",
    recommendation: "A Bride for Rip Van Winkle",
  },
  {
    voter: "nir",
    bestPicture: "Digger",
    bestPerformance: { actor: "Tom Cruise", film: "Digger" },
    bestOlderFilm: "Pirates of the Caribbean: The Curse of the Black Pearl",
    recommendation: "The Room",
  },
];
