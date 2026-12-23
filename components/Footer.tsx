import { profile } from "@/data/profile";

export default function Footer() {
  const year = new Date().getFullYear(); // set at build time; every deploy refreshes it
  return (
    <footer className="shell mt-auto border-t-2 border-line py-8">
      <div className="inner flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-[0.875rem] text-muted">
        <p>
          &copy; {year} {profile.fullName}. Built with Next.js and Three.js.
        </p>
        <a href="#home" className="link inline-block py-2.5">
          Back to top
        </a>
      </div>
    </footer>
  );
}
