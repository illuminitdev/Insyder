import { revalidatePath, revalidateTag } from "next/cache";

export const maxDuration = 60;

export async function GET(req: Request) {
  const cronSecret = (process.env.CRON_SECRET ?? "").trim();
  const isVercelCron = Boolean(req.headers.get("x-vercel-cron"));
  const auth = req.headers.get("authorization") ?? "";

  if (cronSecret) {
    if (auth !== `Bearer ${cronSecret}` && !isVercelCron) {
      return Response.json({ error: "Unauthorized." }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production" && !isVercelCron) {
    const fallbackSecret = (process.env.BLOG_REVALIDATE_SECRET ?? "").trim();
    const provided = (req.headers.get("x-cron-secret") ?? "").trim();
    if (!fallbackSecret || provided !== fallbackSecret) {
      return Response.json({ error: "Unauthorized." }, { status: 401 });
    }
  }

  const base = (process.env.PORTAL_API_URL ?? "").trim().replace(/\/$/, "");
  const intakeKey = (process.env.DEMO_INTAKE_KEY ?? "").trim();
  if (!base || !intakeKey) {
    return Response.json({ error: "Portal API or intake key is not configured." }, { status: 503 });
  }

  try {
    const res = await fetch(`${base}/v1/public/blog/cron`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-intake-key": intakeKey,
      },
      body: "{}",
      signal: AbortSignal.timeout(45_000),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      publishedScheduled?: number;
      generated?: number;
      skippedReason?: string;
    };

    if (!res.ok) {
      return Response.json({ error: "Portal cron failed.", status: res.status, data }, { status: 502 });
    }

    if ((data.publishedScheduled ?? 0) > 0 || (data.generated ?? 0) > 0) {
      revalidateTag("blog", "max");
      revalidatePath("/blog");
      revalidatePath("/blog/rss.xml");
      revalidatePath("/sitemap.xml");
    }

    return Response.json({ ok: true, ...data });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Could not reach portal API." },
      { status: 502 },
    );
  }
}
