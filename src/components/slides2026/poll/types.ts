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

/** The head-to-head needs a Best Picture from both the viewer and Jerry. */
export const showAwards = (ballots: Ballot[], viewer: string): boolean =>
  Boolean(
    ballotOf(ballots, viewer)?.bestPicture && ballotOf(ballots, JERRY)?.bestPicture
  );

/** It's only a race with two or more entries. */
export const showBestPictureRace = (ballots: Ballot[]): boolean =>
  friendBallots(ballots).filter((b) => b.bestPicture).length > 1;

export const showRecommendations = (ballots: Ballot[]): boolean =>
  friendBallots(ballots).some((b) => b.recommendation);
