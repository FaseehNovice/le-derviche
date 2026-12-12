import type { MetadataRoute } from "next";
import { nav, siteUrl } from "@/data/restaurant";

export default function sitemap(): MetadataRoute.Sitemap {
  return nav.map(({ href }) => {
    const route = href === "/" ? "" : href;
    return { url: `${siteUrl}${route}`, lastModified: new Date(), changeFrequency: "monthly", priority: route ? 0.8 : 1 };
  });
}
