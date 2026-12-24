export const dynamic = "force-static";

import type { MetadataRoute } from "next";

const SITE_URL = "https://deskplix.vercel.app";

const routes = [
  "",
  "/pdf-tools",
  "/photo-signature",
  "/document-scanner",
  "/calculators",
  "/documents",
  "/qr",
  "/about",
  "/privacy",
  "/terms",
];

export default function Sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}