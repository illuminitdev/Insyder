import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ResourceDetailView from "@/components/ResourceDetailView";
import { getResourceBySlug } from "@/lib/resources";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);
  if (!resource) return { title: "Signal not found — Insyder" };

  const title = `${resource.title} — ${SITE_NAME}`;
  const description = resource.description || `Download ${resource.title} from Insyder.`;
  const ogImage = resource.coverImageUrl || "/opengraph-image";

  return {
    title,
    description,
    alternates: { canonical: `/signals/${resource.slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/signals/${resource.slug}`,
      siteName: SITE_NAME,
      images: [{ url: ogImage, alt: resource.title }],
    },
  };
}

export default async function SignalDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);
  if (!resource) notFound();

  return <ResourceDetailView resource={resource} />;
}
