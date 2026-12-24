export const dynamic = "force-static";

import type { MetadataRoute } from "next";

const SITE_URL = "https://deskplix.vercel.app";

export default function Robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}