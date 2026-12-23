import type { Metadata } from "next";

// Title, description, address and share card for the pages behind the bench.
export function pageMeta(name: string, description: string, path: string): Metadata {
  const title = `${name}, by Gianne Marcko Aure`;
  const images = ["/opengraph-image.png"];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
