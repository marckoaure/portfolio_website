import PcDesktop from "@/components/PcDesktop";

// The inside of the retro PC. The desktop stays; the address says which
// program is in front.
export default function PcLayout({ children }: LayoutProps<"/pc">) {
  return <PcDesktop>{children}</PcDesktop>;
}
