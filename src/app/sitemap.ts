import type { MetadataRoute } from "next";

import { getPublicRecruiters } from "@/lib/recruiters";
import { siteConfig } from "@/lib/site-config";

const staticRoutes: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}> = [
  { path: "/", priority: 1, changeFrequency: "monthly" },
  { path: "/apply", priority: 0.9, changeFrequency: "monthly" },
  { path: "/new-to-insurance", priority: 0.8, changeFrequency: "monthly" },
  { path: "/licensed-agents", priority: 0.8, changeFrequency: "monthly" },
  { path: "/team-builders", priority: 0.8, changeFrequency: "monthly" },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/terms-of-use", priority: 0.3, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteConfig.url}${route.path === "/" ? "/" : route.path}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...getPublicRecruiters().map((recruiter) => ({
      url: `${siteConfig.url}/${recruiter.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
