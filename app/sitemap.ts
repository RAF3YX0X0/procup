import type { MetadataRoute } from "next";
import { routes, site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return routes.map((r) => ({
    url: `${site.url}${r.href === "/" ? "" : r.href}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: r.href === "/" ? 1 : ["/build-karo", "/logic-lagao", "/finovate"].includes(r.href) ? 0.9 : 0.6,
  }));
}
