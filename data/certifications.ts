// -----------------------------------------------------------------------------
// CERTIFICATES, newest first. The list on the page and the wall in the cabin
// (components/CertWall.tsx) both read this.
// `url` = the page that proves it (Coursera verify link), if there is one.
// `files` = the pictures in /public/certs. A set of modules is one entry with
// one picture per module.
// -----------------------------------------------------------------------------

export type CertFile = { src: string; width: number; height: number; name?: string }; // name: only inside a set

export type Certification = {
  name: string;
  issuer: string;
  date: string; // shown as written
  url?: string;
  files: CertFile[];
};

const pic = (file: string, name?: string, width = 1400, height = 990): CertFile => ({ src: `/certs/${file}.webp`, width, height, name });

export const certifications: Certification[] = [
  {
    name: "Google Advanced Data Analytics",
    issuer: "Google, on Coursera",
    date: "June 2026",
    url: "https://coursera.org/verify/professional-cert/5FHT4U6EUIIO",
    files: [pic("google-advanced-data-analytics", undefined, 527, 423)],
  },
  {
    name: "Transfer Learning Demystified (webinar)",
    issuer: "TIP",
    date: "March 2026",
    files: [pic("transfer-learning", undefined, 1121, 792)],
  },
  {
    name: "Google Data Analytics",
    issuer: "Google, on Coursera",
    date: "January 2026",
    url: "https://coursera.org/verify/professional-cert/ZPBGJ07K2QG3",
    files: [pic("google-data-analytics", undefined, 1400, 1082)],
  },
  {
    name: "Solar PV Systems and Basic IoT modules",
    issuer: "Cavite State University and UiTM",
    date: "October 2025",
    files: [
      pic("iot-1", "Basic IoT using MIT App Inventor"),
      pic("iot-2", "Google Firebase and MIT App Inventor"),
      pic("solar-1", "Introduction to Renewable Energy and Solar PV Systems"),
      pic("solar-2", "Solar PV System Design and Sizing"),
      pic("solar-3", "Installation and Safety Standards for Solar PV Systems"),
      pic("solar-4", "Operation, Maintenance and Troubleshooting of Solar PV Systems"),
      pic("solar-5", "Solar PV Policy, Economics and Project Planning"),
    ],
  },
  {
    name: "Decoded: Empowering Future Engineers through Data-Driven Insights (webinar)",
    issuer: "Computer Engineering Society, ICpEP.SE",
    date: "May 2025",
    files: [pic("decoded")],
  },
  {
    name: "Campus DEVCON",
    issuer: "AWS Learning Club-Spade",
    date: "April 2025",
    files: [pic("campus-devcon")],
  },
];
