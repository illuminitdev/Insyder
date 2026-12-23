import { getPortalConfig } from "@/lib/resources";

type Params = Promise<{ slug: string }>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request, { params }: { params: Params }) {
  const { slug } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return fail("Invalid request.");

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const company = typeof body.company === "string" ? body.company.trim() : undefined;
  const role = typeof body.role === "string" ? body.role.trim() : undefined;

  if (!name) return fail("Please enter your name.");
  if (name.length > 120) return fail("Name is too long (max 120 characters).");
  if (!EMAIL.test(email)) return fail("Please enter a valid email address.");
  if (email.length > 200) return fail("Email is too long (max 200 characters).");
  if (company && company.length > 200) return fail("Company is too long (max 200 characters).");
  if (role && role.length > 120) return fail("Role is too long (max 120 characters).");

  const payload: Record<string, unknown> = { name, email };
  if (company) payload.company = company;
  if (role) payload.role = role;
  if (body.extraFields && typeof body.extraFields === "object" && !Array.isArray(body.extraFields)) {
    payload.extraFields = body.extraFields;
  }

  const { base, key } = getPortalConfig();
  if (!base || !key) {
    console.error("Resource request not sent: set PORTAL_API_URL and DEMO_INTAKE_KEY");
    return fail("Sorry, we couldn't process your request right now. Please try again later.", 503);
  }

  try {
    const res = await fetch(`${base}/v1/public/resources/${encodeURIComponent(slug)}/request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-intake-key": key,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });

    const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok) {
      const msg =
        (json && typeof json.error === "string" && json.error) ||
        "Sorry, we couldn't process your request right now. Please try again later.";
      return fail(msg, res.status >= 400 && res.status < 500 ? res.status : 502);
    }

    const downloadToken = typeof json?.downloadToken === "string" ? json.downloadToken : undefined;
    const portalDownloadUrl = typeof json?.downloadUrl === "string" ? json.downloadUrl : undefined;
    const downloadUrl = downloadToken
      ? `/api/resources/download/${encodeURIComponent(downloadToken)}`
      : portalDownloadUrl;

    return Response.json(
      {
        ...json,
        ok: true,
        downloadUrl,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error(`Could not reach portal for resource ${slug}:`, err);
    return fail("Sorry, we couldn't process your request right now. Please try again later.", 502);
  }
}
