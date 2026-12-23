import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { SHOW_PRICING } from "@/lib/features";
import { getAllBlogSlugs } from "@/lib/blog";
import { getResources } from "@/lib/resources";

// Every public page. Add new pages here.
const pages: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/product", priority: 0.9 },
  { path: "/solutions", priority: 0.9 },
  { path: "/discover", priority: 0.8 },
  { path: "/monitor", priority: 0.8 },
  { path: "/accounts", priority: 0.8 },
  { path: "/contact-profiling", priority: 0.8 },
  { path: "/outreach", priority: 0.8 },
  ...(SHOW_PRICING ? [{ path: "/pricing", priority: 0.8 }] : []),
  { path: "/demo", priority: 0.7 },
  { path: "/about", priority: 0.6 },
  { path: "/privacy", priority: 0.2 },
  { path: "/terms", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = pages.map(({ path, priority }) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    changeFrequency: "monthly",
    priority,
  }));

  const [blogSlugs, guidesRes, signalsRes] = await Promise.all([
    getAllBlogSlugs(),
    getResources({ type: "guide", limit: 50 }),
    getResources({ type: "signal", limit: 50 }),
  ]);

  const blogEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/blog`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...blogSlugs.map(({ slug, updatedAt }) => ({
      url: `${SITE_URL}/blog/${slug}`,
      lastModified: updatedAt ? new Date(updatedAt) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];

  const resourceEntries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/guides`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/signals`, changeFrequency: "weekly", priority: 0.8 },
    ...guidesRes.items.map((item) => ({
      url: `${SITE_URL}/guides/${item.slug}`,
      lastModified: item.publishedAt ? new Date(item.publishedAt) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...signalsRes.items.map((item) => ({
      url: `${SITE_URL}/signals/${item.slug}`,
      lastModified: item.publishedAt ? new Date(item.publishedAt) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  return [...staticEntries, ...blogEntries, ...resourceEntries];
}
