import type { Ballot, PosterLike, TmdbLookup } from "../../../types";

/** Props shared by the slides built from the year-end poll. */
export interface PollSlideProps {
  ballots: Ballot[];
  /** Diary tag of the person looking at the deck. */
  viewer: string;
  tmdb: TmdbLookup;
}

export const JERRY = "jerry";

/** A poll answer as a poster; films outside the cache get a title card. */
export const posterFor = (title: string, tmdb: TmdbLookup): PosterLike => ({
  title,
  posterPath: tmdb[title]?.posterPath ?? null,
});

export const ballotOf = (ballots: Ballot[], voter: string) =>
  ballots.find((b) => b.voter === voter);

/** Everyone's ballots but Jerry's, by name. */
export const friendBallots = (ballots: Ballot[]): Ballot[] =>
  ballots
    .filter((b) => b.voter !== JERRY)
    .sort((a, b) => a.voter.localeCompare(b.voter));

/** Jerry's winners are enough; the viewer's are shown next to them if they voted. */
export const showAwards = (ballots: Ballot[]): boolean =>
  Boolean(ballotOf(ballots, JERRY)?.bestPicture);

/** Everyone's Best Picture, friends by name and then Jerry. */
export const bestPictureEntries = (
  ballots: Ballot[]
): { voter: string; title: string }[] =>
  [
    ...friendBallots(ballots),
    ...ballots.filter((b) => b.voter === JERRY),
  ].flatMap(({ voter, bestPicture }) =>
    bestPicture ? [{ voter, title: bestPicture }] : []
  );

/** It's only a race with two or more entries. */
export const showBestPictureRace = (ballots: Ballot[]): boolean =>
  bestPictureEntries(ballots).length > 1;

export const showRecommendations = (ballots: Ballot[]): boolean =>
  friendBallots(ballots).some((b) => b.recommendation);
