import AnchorScroll from "@/components/AnchorScroll";
import SideNav from "@/components/SideNav";
import MobileNav from "@/components/MobileNav";
import Climber from "@/components/Climber";
import Workbench from "@/components/Workbench";
import ProjectList from "@/components/ProjectList";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import BumpMe from "@/components/BumpMe";
import Bag from "@/components/Bag";
import OreBand from "@/components/OreBand";
import Footer from "@/components/Footer";
import { profile } from "@/data/profile";

// Structured data: tells search engines this page is about a person and
// which profiles belong to them (can show as a richer search result).
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.fullName,
  url: profile.siteUrl,
  image: `${profile.siteUrl}${profile.headshot}`,
  jobTitle: profile.role,
  description: profile.tagline,
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Cavite State University",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Tagaytay City",
    addressRegion: "Cavite",
    addressCountry: "PH",
  },
  sameAs: [profile.github, profile.linkedin, profile.facebook],
};

export default function Home() {
  return (
    <>
      <AnchorScroll />
      <SideNav />
      <MobileNav />
      <Climber />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main id="main" className="flex-1">
        <Workbench />
        <div className="top-fade" aria-hidden />
        <About />
        <OreBand depth={0} />
        <Experience />
        <OreBand depth={1} />
        <Skills />
        <OreBand depth={2} />
        <ProjectList />
        <OreBand depth={3} />
        <Contact />
        <OreBand depth={4} />
        <BumpMe />
        <OreBand depth={5} />
      </main>
      <Footer />
      <Bag />
    </>
  );
}
