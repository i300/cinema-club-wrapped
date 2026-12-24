import type { PersonStats2026, Stats2026 } from "../../../types";

/** Props shared by every per-person slide. */
export interface PersonSlideProps {
  person: PersonStats2026;
  stats: Stats2026;
}
