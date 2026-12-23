// The page's sections, in order. Shared by the desktop side-nav and the
// mobile menu so they can never disagree. Each `id` must match the `id` on
// that section's <section> element. Bump Me is left out on purpose: it is a
// surprise at the end of the page, not a destination.
export const SECTIONS = [
  { label: "Home", id: "home" },
  { label: "Music player", id: "player" },
  { label: "Projects", id: "projects" },
  { label: "About", id: "about" },
  { label: "Experience", id: "experience" },
  { label: "Skills", id: "skills" },
  { label: "Contact", id: "contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
