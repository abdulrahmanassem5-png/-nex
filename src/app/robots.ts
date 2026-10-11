import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://makhzany.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/change-password"],
        disallow: [
          "/dashboard",
          "/products",
          "/categories",
          "/suppliers",
          "/customers",
          "/movements",
          "/purchases",
          "/sales",
          "/reports",
          "/users",
          "/activity-logs",
          "/settings",
          "/api/",
          "/print/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
