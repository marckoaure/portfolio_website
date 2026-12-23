import Image from "next/image";
import { profile } from "@/data/profile";

// First thing under the ground: who he is, before any project.
export default function About() {
  const [lead, ...rest] = profile.bio;
  return (
    <section id="about" className="shell pb-20 pt-44 sm:pb-24 lg:pt-28">
      <div className="inner">
        <h2 className="pixel text-[2.75rem] sm:text-[4rem]">About me</h2>
        <div className="mt-10 grid items-start gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="max-w-[34rem] text-[1.375rem] leading-snug sm:text-[1.75rem]">{lead}</p>
            {rest.map((p) => (
              <p key={p} className="mt-6 max-w-[36rem] text-[1.125rem] leading-relaxed text-subtle">
                {p}
              </p>
            ))}
          </div>
          <div className="order-first grid grid-cols-[8.5rem_1fr] items-start gap-5 lg:order-none lg:col-span-4 lg:col-start-9 lg:block">
            <Image src={profile.headshot} alt="Gianne Marcko Aure in a black suit" width={280} height={280} sizes="(min-width: 64rem) 280px, 136px" className="w-full border-4 border-line lg:max-w-[17.5rem]" />
            <dl className="space-y-3 text-[0.9375rem] leading-snug lg:mt-6">
              {profile.facts.map((f) => (
                <div key={f.label}>
                  <dt className="text-muted">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
