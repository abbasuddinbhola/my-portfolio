
import type { MetadataRoute } from "next";

import { projects } from "@/data/projects";
import { routing } from "@/i18n/routing";

const baseUrl = "https://your-domain.com";

export default function sitemap(): MetadataRoute.Sitemap {
  // Home pages
  const homePages: MetadataRoute.Sitemap = routing.locales.map(
    (locale) => ({
      url: `${baseUrl}/${locale}`,
      changeFrequency: "weekly",
      priority: 1,
      alternates: {
        languages: {
          en: `${baseUrl}/en`,
          bn: `${baseUrl}/bn`,
          ar: `${baseUrl}/ar`,
        },
      },
    })
  );

  // Project details pages
  const projectPages: MetadataRoute.Sitemap = projects.flatMap(
    (project) =>
      routing.locales.map((locale) => ({
        url: `${baseUrl}/${locale}/projects/${project.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: {
          languages: {
            en: `${baseUrl}/en/projects/${project.slug}`,
            bn: `${baseUrl}/bn/projects/${project.slug}`,
            ar: `${baseUrl}/ar/projects/${project.slug}`,
          },
        },
      }))
  );

  return [...homePages, ...projectPages];
}
