import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(req: Request) {
  const expected = (process.env.BLOG_REVALIDATE_SECRET ?? "").trim();
  if (!expected) {
    return Response.json({ error: "Revalidation secret is not configured." }, { status: 503 });
  }

  const provided = (req.headers.get("x-revalidate-secret") ?? "").trim();
  if (!provided || provided !== expected) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { slug?: unknown };
  const slug = typeof body.slug === "string" ? body.slug.trim() : "";

  revalidateTag("blog", "max");
  revalidatePath("/blog");
  revalidatePath("/blog/rss.xml");
  revalidatePath("/sitemap.xml");

  if (slug) {
    revalidateTag(`blog:${slug}`, "max");
    revalidatePath(`/blog/${slug}`);
  }

  return Response.json({ revalidated: true, slug: slug || null });
}
