const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://caixilhoaqui.pt";

export default function sitemap() {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
