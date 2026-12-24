import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * GitHub Pages only serves files that exist, so give each year's URL its own
 * copy of index.html. Keep in sync with LINKABLE_YEARS in useYearRoute.ts.
 */
const yearPages = (years: number[]): Plugin => {
  let outDir = "";
  return {
    name: "year-pages",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    writeBundle() {
      for (const year of years) {
        const dir = resolve(outDir, String(year));
        mkdirSync(dir, { recursive: true });
        copyFileSync(resolve(outDir, "index.html"), resolve(dir, "index.html"));
      }
    },
  };
};

// https://vite.dev/config/
export default defineConfig({
  base: "https://i300.github.io/cinema-club-wrapped/",
  plugins: [react(), tailwindcss(), yearPages([2025, 2026])],
  server: {
    // Listen on all interfaces so the dev server is reachable over Tailscale,
    // and accept requests addressed to MagicDNS (*.ts.net) hostnames.
    host: true,
    allowedHosts: [".ts.net"],
  },
});
