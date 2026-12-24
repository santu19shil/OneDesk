export const dynamic = "force-static";

const SITE_URL = "https://vercel.app";

export default function Robots() {
  return (
    <>
      <meta name="robots" content="index, follow" />
      <link rel="sitemap" href={`${SITE_URL}/sitemap.xml`} />
    </>
  );
}