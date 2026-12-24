export const dynamic = "force-static";

import Link from "next/link";

const SITE_URL = "https://vercel.app";

const routes = [
  "/",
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

export default function Sitemap() {
  return (
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      {routes.map((route) => (
        <url key={route}>
          <loc>{SITE_URL}{route}</loc>
          <lastmod>{new Date().toISOString().split("T")[0]}</lastmod>
          <changefreq>weekly</changefreq>
          <priority>
            {route === "/" ? "1.0" : route.startsWith("/pdf-tools") ? "0.8" : "0.5"}
          </priority>
        </url>
      ))}
    </urlset>
  );
}