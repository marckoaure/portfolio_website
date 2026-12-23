"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Sprite from "./Sprite";
import { software } from "@/data/projects";

export default function PcIcons() {
  const path = usePathname();
  const open = path === "/pc" ? software[0].slug : path.split("/")[2];
  return (
    <nav aria-label="Software projects" className="pc-icons pixel">
      <ul>
        {software.map((p) => (
          <li key={p.slug}>
            <Link href={`/pc/${p.slug}`} replace scroll={false} aria-current={p.slug === open ? "page" : undefined}>
              <Sprite name={`pc-${p.slug}`} />
              {p.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
