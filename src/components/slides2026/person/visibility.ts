import type { PersonStats2026, Stats2026 } from "../../../types";

/**
 * Whether each optional per-person slide has enough to say. Shared by the deck
 * (to omit hidden slides) and YourCardSlide (to only repeat what was shown).
 */

/** A real "spot": at least 2 watches there, and at most 2 venues tied. */
export const showOurSpot = (person: PersonStats2026): boolean =>
  person.topVenues.length > 0 &&
  person.topVenues.length <= 2 &&
  person.topVenues[0].count >= 2;

/** A real "month": at least 2 watches in it, and at most 2 months tied. */
export const showOurMonth = (person: PersonStats2026): boolean =>
  person.peakMonths.length > 0 &&
  person.peakMonths.length <= 2 &&
  person.peakMonths[0].count >= 2;

export const showSharedFavorites = (person: PersonStats2026): boolean =>
  person.sharedFavorites.length > 0;

/** Enough movies together to have an era, and a diary year to measure from. */
export const showOpeningNight = (
  person: PersonStats2026,
  stats: Stats2026
): boolean => person.count >= 3 && stats.diaryYear !== null;
