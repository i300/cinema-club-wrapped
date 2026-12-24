import alamo from "../../assets/locations/alamo.webp";
import amc from "../../assets/locations/amc.webp";
import coolidge from "../../assets/locations/coolidge.webp";
import peachTrees from "../../assets/locations/peach-trees-tower.webp";

interface VenueLogo {
  src: string;
  /** Width in px on its own; a tie shows both logos smaller. */
  width: number;
}

/**
 * Custom art per diary location tag. A venue without an entry gets its name in
 * lights instead. There's also a plain version of the Peach Trees logo: import
 * `peach-trees.webp` above in place of the tower one to use it.
 */
export const venueLogos: Record<string, VenueLogo | undefined> = {
  alamo: { src: alamo, width: 290 },
  amc: { src: amc, width: 290 },
  coolidge: { src: coolidge, width: 290 },
  "peach trees": { src: peachTrees, width: 190 },
};
