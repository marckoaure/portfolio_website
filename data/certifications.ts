// -----------------------------------------------------------------------------
// CERTIFICATES, newest first.
// `url` = the page that proves it (Coursera verify link) or an image in
// /public/certs. Leave it out and the row simply has no "View" link.
// -----------------------------------------------------------------------------

export type Certification = {
  name: string;
  issuer: string;
  date: string; // shown as written
  url?: string;
};

export const certifications: Certification[] = [
  {
    name: "Google Advanced Data Analytics",
    issuer: "Google, on Coursera",
    date: "June 2026",
  },
  {
    name: "Transfer Learning Demystified (webinar)",
    issuer: "TIP",
    date: "March 2026",
    url: "/certs/transfer-learning.webp",
  },
  {
    name: "Google Data Analytics",
    issuer: "Google, on Coursera",
    date: "January 2026",
    url: "https://coursera.org/verify/professional-cert/ZPBGJ07K2QG3",
  },
  {
    name: "Solar PV Systems and Basic IoT modules",
    issuer: "Cavite State University and UiTM",
    date: "October 2025",
  },
  {
    name: "Campus DEVCON",
    issuer: "AWS Learning Club-Spade",
    date: "April 2025",
    url: "/certs/campus-devcon.webp",
  },
];
