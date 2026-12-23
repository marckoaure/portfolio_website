import { playerSteps } from "@/data/player";

// The text beside the player. Each [data-step] matches one pose of the model.
export default function PlayerSteps() {
  return (
    <section className="shell player-text">
      {playerSteps.map((step, i) => (
        <div key={step.title} className="player-step">
          <div data-step className="player-col">
            <h2 className="pixel text-[2.25rem] sm:text-[3rem]">
              {step.title}
            </h2>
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
