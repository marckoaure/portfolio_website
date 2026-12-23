"use client";

import { useSyncExternalStore } from "react";
import { profile } from "@/data/profile";

const formatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: profile.timezone,
});
const now = () => formatter.format(new Date());

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 5000);
  return () => clearInterval(id);
}

// Local time in the Philippines, so a client abroad knows if it is a good
// moment to write. The server cannot know it, so it sends a placeholder.
export default function Clock() {
  const time = useSyncExternalStore(subscribe, now, () => "");
  return <span className="whitespace-nowrap tabular-nums">{time || "--:--"}</span>;
}
