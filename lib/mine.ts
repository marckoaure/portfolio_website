// What has been mined on the front page. Kept in memory: it survives going
// into a project and back, and grows back on a fresh visit.
import ores from "./ores.json";

export type Mine = { hits: Record<string, number>; bag: number[]; all: boolean };

const EMPTY: Mine = { hits: {}, bag: ores.bands.map(() => 0), all: false };
let state = EMPTY;
const listeners = new Set<() => void>();

export const readMine = () => state;
export const emptyMine = () => EMPTY;
export const watchMine = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};
const set = (next: Partial<Mine>) => {
  state = { ...state, ...next };
  listeners.forEach((f) => f());
};

/** One hit with the pickaxe. True when it breaks. */
export function strike(key: string, need: number): boolean {
  const n = (state.hits[key] ?? 0) + 1;
  if (n > need) return false;
  set({ hits: { ...state.hits, [key]: n } });
  return n === need;
}

export const collect = (band: number, all: boolean) => set({ bag: state.bag.map((n, i) => (i === band ? n + 1 : n)), all });
