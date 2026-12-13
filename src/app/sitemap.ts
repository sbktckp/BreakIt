import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/login", "/privacy"].map((path) => ({
    url: `https://breakit.examlytics.in${path}`,
  }));
}
