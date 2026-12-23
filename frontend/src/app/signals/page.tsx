import type { Metadata } from "next";
import ResourcesListingView from "@/components/ResourcesListingView";
import { getResources } from "@/lib/resources";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  path: "/signals",
  title: "Free Signals — Insyder",
  description:
    "Explore and download free B2B buying signal snapshots and account intelligence reports from Insyder.",
});

type SearchParams = Promise<{ page?: string; category?: string }>;

export default async function FreeSignalsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const category = sp.category?.trim() || undefined;

  const data = await getResources({ type: "signal", category, page, limit: 24 });

  return (
    <ResourcesListingView
      type="signal"
      items={data.items}
      total={data.total}
      page={data.page}
      limit={data.limit}
      activeCategory={category}
    />
  );
}
