import { useCallback, useEffect, useState } from "react";

/** Years with their own URL. Keep in sync with `yearPages` in vite.config.ts. */
const LINKABLE_YEARS = [2025, 2026];

// BASE_URL is a full URL in production builds and a bare path in dev.
const basePath = new URL(import.meta.env.BASE_URL, window.location.origin)
  .pathname;

/** The year in the current URL (".../2026" or ".../2026/"), or null. */
const yearFromUrl = (): number | null => {
  const { pathname } = window.location;
  if (!pathname.startsWith(basePath)) {
    return null;
  }
  const segment = pathname.slice(basePath.length).replace(/\/$/, "");
  return LINKABLE_YEARS.find((year) => String(year) === segment) ?? null;
};

/**
 * useYearRoute - The open year, kept in the URL so a year can be linked to
 * directly. null means the landing page.
 */
export const useYearRoute = () => {
  const [year, setYearState] = useState(yearFromUrl);

  useEffect(() => {
    const handlePopState = () => setYearState(yearFromUrl());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const setYear = useCallback((next: number | null) => {
    // Keep the query string, which can hold ?lang=.
    const path = next === null ? basePath : `${basePath}${next}/`;
    window.history.pushState(null, "", path + window.location.search);
    setYearState(next);
  }, []);

  return [year, setYear] as const;
};
