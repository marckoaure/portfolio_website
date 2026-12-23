import Link from "next/link";
import PcIcons from "@/components/PcIcons";

// The inside of the retro PC: icons on the left, one open window.
export default function PcLayout({ children }: LayoutProps<"/pc">) {
  return (
    <div className="pc">
      <header className="pc-bar pixel">
        <span>gianne-pc</span>
        <Link href="/" className="pc-off">
          Leave the PC
        </Link>
      </header>
      <div className="pc-desk">
        <PcIcons />
        <main id="main">{children}</main>
      </div>
    </div>
  );
}
