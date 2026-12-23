import { profile } from "@/data/profile";

// Plain text, visible from the first paint. The moving part of the hero is
// the music player beside it (PlayerStory).
export default function Hero() {
  return (
    <section id="home" className="shell player-text hero">
      <div className="player-col">
        <h1 className="font-semibold tracking-[-0.045em]">
          <span className="mb-3 block text-[1.375rem] font-medium tracking-[-0.01em] text-muted sm:text-[1.875rem]">
            Hey, I&apos;m{" "}
          </span>
          <span className="hero-name block">
            <span className="block">Gianne </span>
            <span className="block">Marcko </span>
            <span className="block">Aure</span>
          </span>
        </h1>

        <p className="mt-7 max-w-[26rem] text-[1.125rem] leading-relaxed text-subtle sm:text-[1.375rem] sm:leading-snug">
          {profile.tagline}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#projects" className="btn btn-solid">
            See the work
          </a>
          <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="btn btn-line">
            Resume (PDF)
          </a>
        </div>

        <p className="mt-8 text-[0.875rem] text-muted">
          {profile.role} in Cavite, Philippines.
          {profile.availableForWork && " Open to freelance and part-time work."}
        </p>
      </div>
    </section>
  );
}
