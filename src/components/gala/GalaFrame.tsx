/**
 * The double gold rule around the whole page, shared by the picker and the
 * deck. It stays put while slides move inside it (see SlideDeck).
 */
const GalaFrame = () => (
  <div className="absolute inset-0 pointer-events-none z-20" aria-hidden="true">
    <div className="absolute inset-3 md:inset-5 border border-leaf/50" />
    <div className="absolute inset-[17px] md:inset-[25px] border border-leaf/20" />
  </div>
);

export default GalaFrame;
