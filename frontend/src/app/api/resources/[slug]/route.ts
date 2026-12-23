import { getPortalConfig } from "@/lib/resources";

type Params = Promise<{ slug: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const { slug } = await params;
  const { base, key } = getPortalConfig();
  if (!base || !key) {
    return Response.json({ error: "Resources service is not configured." }, { status: 503 });
  }

  try {
    const res = await fetch(`${base}/v1/public/resources/${encodeURIComponent(slug)}`, {
      headers: {
        "Content-Type": "application/json",
        "x-intake-key": key,
      },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
    });
  } catch (err) {
    console.error(`Failed to fetch resource ${slug} from portal:`, err);
    return Response.json({ error: "Could not reach resources service." }, { status: 502 });
  }
}
