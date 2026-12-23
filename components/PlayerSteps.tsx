import { playerSteps } from "@/data/player";

// The text beside the player. Each [data-step] matches one pose of the model.
export default function PlayerSteps() {
  return (
    <section id="player" className="shell player-text">
      {playerSteps.map((step, i) => (
        <div key={step.title} className="player-step">
          <div data-step className="player-col">
            {i === 0 && (
              <h2 className="mb-8 text-[1.875rem] font-semibold leading-tight tracking-[-0.02em] sm:mb-12 sm:text-[2.75rem]">
                MU-CK, a music player I designed and built
              </h2>
            )}
            <h3 className="text-[1.375rem] font-semibold leading-snug tracking-[-0.01em] sm:text-[1.875rem]">
              {step.title}
            </h3>
            <p className="mt-3 max-w-[30rem] text-[1.0625rem] leading-relaxed text-subtle sm:text-[1.125rem]">
              {step.text}
            </p>
            {i === playerSteps.length - 1 && (
              <a href="/mu-ck/index.html" className="btn btn-line mt-7">
                Try it in 3D
              </a>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
