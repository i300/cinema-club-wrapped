# Plan: per-person slides for "Movies with Jerry Wrapped" (2026)

## Goal

The 2026 deck opens with a "Who are you?" picker (`PersonPicker`), but the
chosen `person` isn't used yet — see the `TODO` in
`src/components/Wrapped2026/Wrapped2026.tsx`. Add five slides personalized to
that viewer and put them **at the front of the deck**, before the existing
year-wide slides:

1. **Together** — how many movies we saw together
2. **Our Spot** — the venue we watched at most
3. **Our Month** — the month we watched the most together
4. **Shared Favorites** — which of Jerry's ranked favorites they were there for
5. **Your Card** — a shareable summary of the above

Order in the deck: `Together → Our Spot → Our Month → Shared Favorites → Your
Card → (existing WelcomeSlide2026 … FavoritesCountdownSlide)`.

> Open question for Jerry before building: should the personal slides come
> before the year-wide ones (as the TODO says), or should "Your Card" be the
> very last slide of the whole deck? This plan follows the TODO; moving Your
> Card to the end is a one-line change.

## Where things live (read these first)

- `src/data/2026/letterboxd_2026_diary.csv` — the only data source. Columns:
  Date Watched, Movie, Release Year, Director, Liked, People Watched With,
  Location, Favorite Rank. People and locations are lowercase Letterboxd tags.
- `src/data/2026/diary.ts` — parses the CSV into `DiaryEntry[]`
  (`people: string[]`, `location: string | null`, `favoriteRank: number | null`).
- `src/data/2026/tmdb.json` — poster/runtime/genre cache keyed by title.
- `src/utils/stats2026.ts` — `calculateStats2026(diary, tmdb)` → `Stats2026`.
  Every collection may be empty; slides must not assume data exists.
- `src/types.ts` — `DiaryEntry`, `DiaryWatch`, `Stats2026`, `MonthBucket`, etc.
- `src/components/Wrapped2026/Wrapped2026.tsx` — builds the `slides` array,
  holds `person` state, `PICKER_MIN_WATCHES = 3`.
- `src/components/slides2026/*` — existing slides. Follow their conventions:
  `Slide` + `SlideEyebrow` + `SlideTitle variant="marquee"`, `ScrollableFade`
  for content that may overflow, `MoviePoster` + `posterOf()` for posters,
  helpers in `format.ts` (`nameList`, `shortDate`, `longDate`), colors
  `text-projector`, `text-marquee`, `text-mist`, `bg-white/5 border-white/12`,
  `font-marquee`, and `max-sm:` variants for phones.
- `PaceSlide.tsx` already draws a 12-month bar chart — reuse its markup for
  Our Month (extract a shared component rather than copy-pasting).
- `FavoritesCountdownSlide.tsx` already renders ranked favorites with posters.

## Step 1 — stats: `calculatePersonStats2026`

Add to `src/utils/stats2026.ts` (or a sibling `personStats2026.ts`):

```ts
calculatePersonStats2026(stats: Stats2026, person: string): PersonStats2026
```

Derive everything from `stats.watches` (already sorted and TMDB-joined) so
it's consistent with the year-wide numbers. Add `PersonStats2026` to
`src/types.ts`. Fields:

- `name` — the tag as-is.
- `watches: DiaryWatch[]` — watches whose `people` includes `person`.
- `count`, `sharePercent` (round(count / stats.totalWatches * 100)).
- `rank` — 1-based position among `stats.people` by count, **competition
  ranking** (ties share a rank), plus `tiedWith: string[]` (others with the
  same count).
- `hours`, `minutes` — summed TMDB runtime of `watches` (per viewing, matching
  how the year-wide total counts rewatches), and `runtimeKnownFor`.
- `justUsCount` — watches where `people` is exactly `[person]`.
- `topVenues: { location: string; count: number }[]` — all venues tied for
  the max count (ignore `null` locations).
- `peakMonths: MonthBucket[]` — all months tied for the max count, and
  `months: MonthBucket[]` — the person's count per month, using the same
  month range as `stats.months` so the chart lines up with PaceSlide.
- `sharedFavorites: DiaryWatch[]` — the person's watches with a
  `favoriteRank`, **deduped by title** (Speed Racer is ranked #5 on two
  viewings), sorted by rank ascending.
- `firstWatch`, `lastWatch` — for the card.

Keep the year-wide `calculateStats2026` unchanged.

## Step 2 — wiring in `Wrapped2026.tsx`

- When `person !== null`, compute `personStats` once (`useMemo`) and prepend
  the five slides to `slides`. Remove the TODO.
- Each slide decides for itself whether it has enough data; build the array
  with conditionals so hidden slides are simply omitted (don't render empty
  slides). Use stable `key`s like `person-together`.
- Viewers can only reach the deck by picking someone with ≥ 3 watches, so
  every person has at least Together, Shared Favorites (if any) and Your Card.

## Step 3 — the five slides

Put them in `src/components/slides2026/person/` (or prefix names with
`Person`). Each takes `{ person: PersonStats2026, stats: Stats2026 }`.
Display names as the lowercase tags, like the existing slides do.

### 1. TogetherSlide

- Eyebrow: `you & jerry`. Title: `We saw {count} movies together`.
- Big number tiles: count, `{hours}h {minutes}m` in the dark together,
  `{sharePercent}% of Jerry's year`.
- Rank line: rank 1 → "You're Jerry's #1 movie buddy". Tied → "Tied for #2
  with nir". Otherwise "#{rank} on Jerry's list". Only show the rank line for
  rank ≤ 5 (being "#10" isn't a flex).
- Optional detail: if `justUsCount > 0`, "{justUsCount} of those were just
  the two of you".
- Poster strip of the shared movies (dedupe titles, cap ~12, `PosterGrid` or
  a row of `MoviePoster`s), only those with a `posterPath`.
- Always shown.

### 2. OurSpotSlide

- Eyebrow: `our spot`. Title: `Most of our movies were at {venue}` (ties:
  `… at {a} and {b}`).
- Show the count ("7 of our 20 movies") and the posters of the movies there.
- Venue display names: add a `VENUE_LABELS` map in `format.ts` from tag →
  display label (e.g. `amc` → "AMC", `alamo` → "Alamo Drafthouse",
  `coolidge` → "the Coolidge", `brattle` → "the Brattle", `home` →
  "Jerry's place"). **Don't invent labels for tags whose meaning isn't
  obvious** (`peach trees`, `bergen st`, `jordans`, `mofa`, `somerville`,
  `plane`) — fall back to the raw tag and leave a `// TODO(jerry)` comment
  listing them so Jerry can fill them in.
- Possessive tags: when the venue is `{person}'s` (e.g. `zoe's` viewed by
  zoe), display "your place".
- **Hide** when the top venue count is < 2 or there are more than 2 tied
  top venues.

### 3. OurMonthSlide

- Eyebrow: `our month`. Title: `{Month} was our month` (ties of two:
  `March and October were our months`).
- Subtitle: "{n} movies together" and list the titles from that month.
- Chart: the 12-month bar chart from PaceSlide showing the person's per-month
  counts, peak months highlighted in `marquee`. Extract the bars into a shared
  `MonthBars` component used by both PaceSlide and this slide; PaceSlide must
  look identical afterwards.
- **Hide** when the peak count is < 2 or more than 2 months tie for the peak.

### 4. SharedFavoritesSlide

- Eyebrow: `shared favorites`. Title: `You were there for {k} of Jerry's top
  {N}` where N = `stats.favorites.length`.
- List the shared favorites with rank number, poster, title, date watched
  together. If the person was at #1, make that row the hero ("You were there
  for Jerry's #1 movie of the year").
- **Hide** when `sharedFavorites` is empty.

### 5. YourCardSlide

- A compact, screenshot-friendly summary card: name, count together, hours,
  top venue (if Our Spot is shown), peak month (if Our Month is shown),
  highest-ranked shared favorite with poster, first and last movie together
  with dates.
- Must fit on one phone screen with no scrolling at 390×844 — it's meant to
  be screenshotted. No share button or image export in this pass.
- Always shown.

## Expected values (use these to check the implementation)

From the current CSV (70 viewings). Runtime depends on `tmdb.json`.

| person | count | % | rank | runtime | just us | top venue | peak month(s) | shared favorites (rank) |
|---|---|---|---|---|---|---|---|---|
| zoe | 27 | 39 | 1 | 54h 23m | 14 | home (7) | Jan (5) | 2, 5, 6, 8, 12, 14 |
| alex | 20 | 29 | 2 (tied w/ nir) | 43h 49m | 0 | amc (7) | Mar, Oct (4) | 1, 4, 5, 7, 10, 11, 13 |
| nir | 20 | 29 | 2 (tied w/ alex) | 43h 45m | 0 | peach trees, amc (7) | Mar (4) | 1, 4, 5, 7, 10, 11, 13 |
| michael | 15 | 21 | 4 | 32h 48m | 0 | peach trees (7) | Mar, Apr (3) | 1, 4, 5, 8, 10, 11 |
| brenna | 13 | 19 | 5 | 27h 47m | 3 | peach trees (9) | Mar (3) | 4, 5, 10, 11 |
| jojo | 8 | 11 | 6 | 16h 59m | 1 | peach trees (4) | Mar, Apr (2) | 4, 5, 10 |
| mo | 6 | 9 | 7 (tied w/ sam) | 12h 1m | 0 | coolidge, brattle (2) | Jan, Feb (2) | 2, 6, 14 |
| sam | 6 | 9 | 7 (tied w/ mo) | 13h 2m | 0 | peach trees (4) | Mar, Apr (2) | 4, 5, 10 |
| juliet | 5 | 7 | 9 | 12h 1m | 0 | peach trees (3) | Mar (2) | 4, 5, 10 |
| tessa | 3 | 4 | 10 | 6h 30m | 0 | 3-way tie (1) → hidden | 3-way tie (1) → hidden | 5 |

Speed Racer must appear once in shared favorites, not twice. Tessa's deck
should have Together, Shared Favorites and Your Card only.

## Verification

1. `npm run build` and `npm run lint` pass.
2. Run the dev server (`npm run dev`, app at
   `http://localhost:5173/cinema-club-wrapped/`), pick **zoe**, **nir** (ties)
   and **tessa** (hidden slides), and step through the personal slides,
   checking the numbers against the table above.
3. Screenshot every new slide at phone width (390×844) as well as desktop —
   nothing overflows horizontally, and Your Card fits without scrolling.
4. Confirm the existing year-wide slides, especially PaceSlide after the
   `MonthBars` extraction, look unchanged.

## Out of scope

- Image export / share buttons for Your Card.
- The other ideas from brainstorming (firsts & lasts slide, co-watcher
  "package deal", genre, hit rate, big win/miss, rewatches, group size).
- Changing the picker threshold or the year-wide slides.
