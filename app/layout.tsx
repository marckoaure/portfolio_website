import type { Metadata, Viewport } from "next";
import { Geist, Jersey_10 } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";
import { profile } from "@/data/profile";

// Runs before the page paints: if the visitor chose light mode before, set it
// now so the wrong theme never flashes.
const themeScript = `(function(){try{if(localStorage.getItem('theme')==='light'){document.documentElement.dataset.theme='light';}}catch(e){}})();`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Pixel lettering for names and headings. One weight only.
const jersey = Jersey_10({
  variable: "--font-jersey",
  weight: "400",
  subsets: ["latin"],
});

const title = `${profile.firstName} ${profile.lastName}, embedded and web developer`;
const description =
  "Computer Engineering student in Cavite, Philippines. I build embedded devices and the web apps around them: a music player, a self-balancing robot, web systems.";

export const metadata: Metadata = {
  // Lets Next turn relative URLs (like the generated OG image) into absolute ones.
  metadataBase: new URL(profile.siteUrl),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/",
    siteName: `${profile.firstName} ${profile.lastName}`,
    type: "website",
    locale: "en_PH",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#14110f", colorScheme: "dark light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${jersey.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-fg">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
