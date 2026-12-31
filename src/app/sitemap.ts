import type { MetadataRoute } from "next";
import { services } from "@/lib/services";
import { site } from "@/lib/site";
import { stateGuides } from "@/lib/states";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "", "/pricing", "/services", "/states", "/about", "/contact", "/track",
    ...services.map((s) => `/services/${s.slug}`),
    ...stateGuides.map((g) => `/states/${g.slug}`),
  ].map((p) => ({ url: site.url + p }));
}
