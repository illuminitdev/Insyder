import type { Metadata } from "next";
import ResourcesListingView from "@/components/ResourcesListingView";
import { getResources } from "@/lib/resources";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  path: "/guides",
  title: "Free Guides — Insyder",
  description:
    "Download practical guides on B2B account intelligence, buying signals, and outbound execution.",
});

type SearchParams = Promise<{ page?: string; category?: string }>;

export default async function FreeGuidesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const category = sp.category?.trim() || undefined;

  const data = await getResources({ type: "guide", category, page, limit: 24 });

  return (
    <ResourcesListingView
      type="guide"
      items={data.items}
      total={data.total}
      page={data.page}
      limit={data.limit}
      activeCategory={category}
    />
  );
}
