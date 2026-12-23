"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import ores from "@/lib/ores.json";
import { emptyMine, readMine, watchMine } from "@/lib/mine";

// What the visitor has mined so far. Shows up with the first ore.
export default function Bag() {
  const { bag, all } = useSyncExternalStore(watchMine, readMine, emptyMine);
  const total = bag.reduce((a, b) => a + b, 0);
  return (
    <>
      <p className="sr-only" role="status">
        {total > 0 && (all ? "You mined every ore." : `Ores in the bag: ${total}`)}
      </p>
      <div id="bag" className="bag pixel" data-show={total > 0} aria-hidden>
        {bag.map((n, i) =>
          n > 0 ? (
            <span key={ores.bands[i].ore}>
              <i className="gem" style={{ "--i": i } as CSSProperties} />
              {n}
            </span>
          ) : null,
        )}
        {all && <b>You mined it all!</b>}
      </div>
    </>
  );
}
