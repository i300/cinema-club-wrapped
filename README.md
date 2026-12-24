# Cinema Club Wrapped

A Spotify Wrapped-style year-in-review for your movie club, built with React and Vite.

## Getting Started

### Installation

```bash
npm install
```

### Running the App

The app works out of the box with pre-fetched TMDB data. No API key needed for normal use.

```bash
npm run dev
```

### Linking to a year

Each year has its own URL, so a link can skip the year picker:

- https://i300.github.io/cinema-club-wrapped/2026
- https://i300.github.io/cinema-club-wrapped/2025

To add a year, list it in both `src/hooks/useYearRoute.ts` and the `yearPages`
call in `vite.config.ts`.

## Managing Movie Data

### Adding New Movies

1. Edit `src/data/2025/movieList.ts` and add your movie to the `movieList` array:
   ```typescript
   {
     title: "Inception",
     year: 2010,
     watchedDate: "2026-01-15",
     eventName: "Mind Bender Night",
     attendees: ["Jerry", "Nir", "Alex"],
     host: "Jerry"
   }
   ```

2. Create a `.env` file (copy from `.env.example`) and add your TMDB API key:
   ```bash
   cp .env.example .env
   # Edit .env and add: VITE_TMDB_API_KEY=your_key_here
   ```

3. Run the fetch script to get TMDB data for all movies:
   ```bash
   npm run fetch-tmdb
   ```

4. Commit both files to git:
   ```bash
   git add src/data/2025/movieList.ts src/data/2025/enriched-movies.json
   git commit -m "Add new movie"
   ```

### Updating the 2026 personal diary

2026 is a personal Letterboxd year in review, not a club season. Its single
source of truth is `src/data/2026/letterboxd_2026_diary.csv` (columns:
`Date Watched, Movie, Release Year, Director, Liked, People Watched With,
Favorite Rank`). Every stat and slide is derived from it at runtime.

To change it:

1. Edit the CSV — add a watch, fix a rank, correct a companion list.
2. Refresh the poster/runtime cache:
   ```bash
   npm run fetch-tmdb-2026
   ```
   Read the resolution report it prints. If a title resolved to the wrong
   film, add an entry to `src/data/2026/tmdbOverrides.ts` and re-run.
3. Commit the CSV and `src/data/2026/tmdb.json` together.

The deck renders fine before step 2 — a new film just shows without a poster
and doesn't contribute to the runtime total until the cache is refreshed.

### Adding the year-end poll answers

Three 2026 slides come from a poll: "And the award goes to…" (the viewer's
picks vs. Jerry's), "The Best Picture race" and "Coming attractions". They stay
hidden until `src/data/2026/ballots.ts` has answers; that file explains what
each slide needs.

1. Add one entry per person, Jerry included.
2. Run `npm run fetch-tmdb-2026` to get posters for films outside the diary and
   photos of the performers (saved to `src/data/2026/tmdb-people.json`).

### Adding venue art

"Most of our movies shown at…" uses a logo per venue, listed in
`src/components/slides2026/venueLogos.ts`. A venue without one shows its name
instead. Export logos as WebP, about 1000px wide, with a transparent background.

### Editing 2026 copy and adding languages

Every piece of text in the 2026 deck lives in
`src/i18n/locales/en.json`, grouped by slide. Edit it there; the components
only reference keys.

- `{{name}}` is filled in with a value at runtime.
- `key_one` / `key_other` are singular/plural forms, picked by `{{count}}`.
- `<hl>…</hl>` and similar tags mark styled spans (rendered by `Trans`).
- `venues` maps Letterboxd location tags to display names.

To add a language, create `src/i18n/locales/<code>.json` (e.g. `es.json`)
with the same keys. It's picked up automatically; any key it leaves out falls
back to English. The locale comes from `?lang=es`, then the browser language.
Month names come from the browser's `Intl` data, so they translate without
any work.

### Getting a TMDB API Key

1. Create a free account at [https://www.themoviedb.org/](https://www.themoviedb.org/)
2. Request an API key at [https://www.themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)
3. Add to `.env`: `VITE_TMDB_API_KEY=your_key_here`

### Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run fetch-tmdb` - Fetch TMDB data for movies in the 2025 movieList
- `npm run fetch-tmdb-2026` - Refresh the poster/runtime cache for the 2026 diary

## How It Works

This app uses pre-fetched data from The Movie Database (TMDB) to display movie statistics. The `fetch-tmdb` script runs on-demand to update the movie data, allowing the app to work completely offline without an API key once the data is fetched.

## Tech Stack

- React 19
- TypeScript
- Vite
- Framer Motion
- Tailwind CSS
- TMDB API

> The `fetch-tmdb` script is run directly with `node scripts/fetch-tmdb-data.ts`
> and relies on Node's built-in TypeScript type stripping, so it needs Node 22.18+
> (or 23.6+).
