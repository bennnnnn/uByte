import type { MetadataRoute } from "next";
import { absoluteUrl, siteHost } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        // Share images and the structured-data logo live under /api — crawlers
        // (Googlebot, Twitterbot) must be able to fetch them.
        allow: ["/", "/api/og", "/api/pwa-icon"],
        disallow: [
          "/api/",
          "/a/",
          "/admin",
          "/profile",
          "/settings",
          "/dashboard",
          "/notifications",
          "/login",
          "/signup",
          "/reset-password",
          "/verify-email",
          "/onboarding",
          "/maintenance",
          "/unsubscribed",
          "/u/",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteHost(),
  };
}
