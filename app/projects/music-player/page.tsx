import type { Metadata } from "next";
import Footer from "@/components/Footer";
import PlayerSteps from "@/components/PlayerSteps";
import PlayerStory from "@/components/PlayerStory";
import { BackToBench, Facts, NextOnBench } from "@/components/ProjectParts";
import { hardware } from "@/data/projects";
import { pageMeta } from "@/lib/pageMeta";

const project = hardware[0];
export const metadata: Metadata = pageMeta(project.title, project.text, "/projects/music-player");

// The 3D model comes apart as you scroll (PlayerStory).
export default function MusicPlayerPage() {
  return (
    <div className="solo">
      <BackToBench />
      <main id="main">
        <PlayerStory>
          <section className="shell player-text hero">
            <div className="player-col">
              <h1 className="pixel text-[clamp(4rem,17vw,5.5rem)] lg:text-[clamp(6rem,9vw,9rem)]">
                MU-CK <span className="mt-2 block text-[0.42em]">music player</span>
              </h1>
              <p className="mt-6 max-w-[26rem] text-[1.25rem] leading-snug text-subtle sm:text-[1.5rem]">{project.text}</p>
              <p className="mt-6 text-muted">Scroll to take it apart.</p>
            </div>
          </section>
          <PlayerSteps />
        </PlayerStory>
        <div className="top-fade" aria-hidden />
        <div className="shell py-16">
          <div className="inner">
            <Facts project={project} />
          </div>
        </div>
        <NextOnBench slug={project.slug} />
      </main>
      <Footer />
    </div>
  );
}
