import Image from "next/image";
import { profile } from "@/data/profile";
import Section from "./Section";

export default function About() {
  return (
    <Section id="about" title="About">
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
        <div className="space-y-5 text-[1.125rem] leading-relaxed text-subtle lg:col-span-7 lg:text-[1.375rem]">
          {profile.bio.map((p) => (
            <p key={p} className="max-w-[38rem]">
              {p}
            </p>
          ))}
        </div>
        <Image
          src={profile.headshot}
          alt="Gianne Marcko Aure in a black suit"
          width={280}
          height={280}
          sizes="(min-width: 64rem) 280px, 160px"
          className="order-first w-40 rounded-[4px] border border-line lg:order-none lg:col-span-4 lg:col-start-9 lg:w-[17.5rem]"
        />
      </div>
    </Section>
  );
}
