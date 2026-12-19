import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL ?? "http://localhost:5282";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/order/", "/checkout", "/cart", "/login"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}