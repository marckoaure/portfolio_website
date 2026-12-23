import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

// The preview card shown when the site link is shared (LinkedIn, Messenger,
// Discord, X...). Generated once at build time from the profile data.
export const alt = `${profile.fullName}, with the MU-CK music player`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const host = new URL(profile.siteUrl).host;
  const photo = await readFile(join(process.cwd(), "assets/og-player.png"), "base64");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#121416", color: "#ecedee" }}>
        <div style={{ width: 760, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 64px 72px" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 112, fontWeight: 700, lineHeight: 0.95, letterSpacing: -5 }}>
            <span>Gianne</span>
            <span>Marcko</span>
            <span>Aure</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 34, lineHeight: 1.35, color: "#b9bdc1", maxWidth: 620 }}>{profile.tagline}</span>
            <span style={{ marginTop: 20, fontSize: 24, color: "#989ea4" }}>{host}</span>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws plain images */}
        <img src={`data:image/png;base64,${photo}`} alt="" width={367} height={594} style={{ marginLeft: 10, marginTop: 18 }} />
      </div>
    ),
    size
  );
}
