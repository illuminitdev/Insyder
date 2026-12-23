import { NextResponse } from "next/server";
import { getPortalConfig } from "@/lib/resources";

type Params = Promise<{ token: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const { token } = await params;
  const { base } = getPortalConfig();
  if (!base) {
    return Response.json({ error: "Download service is not configured." }, { status: 503 });
  }

  try {
    const res = await fetch(`${base}/v1/public/resources/download/${encodeURIComponent(token)}`, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });

    const location = res.headers.get("location");
    if (location && res.status >= 300 && res.status < 400) {
      return NextResponse.redirect(location, { status: 302 });
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return new Response(text || "Download link is invalid or expired.", {
        status: res.status,
        headers: { "Content-Type": res.headers.get("content-type") ?? "text/plain" },
      });
    }

    return res;
  } catch (err) {
    console.error("Failed to resolve resource download:", err);
    return Response.json({ error: "Could not reach download service." }, { status: 502 });
  }
}
