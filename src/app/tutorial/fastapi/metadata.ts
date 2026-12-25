import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/seo";

export function courseMetadata(title: string, description: string, path: string): Metadata {
  const url = absoluteUrl(path);
  const image = absoluteUrl("/api/og?" + new URLSearchParams({ title, description }));
  return {
    title, description, keywords: null,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "uByte", type: "article", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
