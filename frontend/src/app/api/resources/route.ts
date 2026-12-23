import { getPortalConfig } from "@/lib/resources";

export async function GET(req: Request) {
  const { base, key } = getPortalConfig();
  if (!base || !key) {
    return Response.json({ error: "Resources service is not configured." }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const forward = new URLSearchParams();
  for (const param of ["type", "category", "page", "limit"]) {
    const val = searchParams.get(param);
    if (val) forward.set(param, val);
  }

  const qs = forward.toString();
  try {
    const res = await fetch(`${base}/v1/public/resources${qs ? `?${qs}` : ""}`, {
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
    console.error("Failed to fetch resources from portal:", err);
    return Response.json({ error: "Could not reach resources service." }, { status: 502 });
  }
}
