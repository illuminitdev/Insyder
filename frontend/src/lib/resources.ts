// Server-only resources data client talking to insyder-portal's public resources API.

export type ResourceType = "guide" | "signal";

export interface ResourceFieldOption {
  label: string;
  value: string;
}

export interface ResourceFormField {
  name?: string;
  key?: string;
  id?: string;
  label?: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  options?: Array<string | ResourceFieldOption>;
}

export interface ResourceSummary {
  id: string;
  type: ResourceType;
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  coverImageUrl: string | null;
  fileName: string;
  fileSize: number | null;
  publishedAt: string;
}

export interface ResourceDetail extends ResourceSummary {
  formHeading: string | null;
  formFieldsJson: ResourceFormField[] | null;
}

export interface ResourceListResponse {
  items: ResourceSummary[];
  total: number;
  page: number;
  limit: number;
}

export function getPortalConfig() {
  const base = (process.env.PORTAL_API_URL ?? "").trim().replace(/\/$/, "");
  const key = (process.env.DEMO_INTAKE_KEY ?? "").trim();
  return { base, key };
}

async function resourceFetch<T>(
  path: string,
  tags: string[],
  revalidate = 300,
): Promise<T | null> {
  const { base, key } = getPortalConfig();
  if (!base || !key) return null;

  try {
    const res = await fetch(`${base}${path}`, {
      headers: {
        "Content-Type": "application/json",
        "x-intake-key": key,
      },
      signal: AbortSignal.timeout(10_000),
      next: { revalidate, tags },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getResources(opts?: {
  type?: ResourceType;
  category?: string;
  page?: number;
  limit?: number;
}): Promise<ResourceListResponse> {
  const page = Math.max(1, opts?.page ?? 1);
  const limit = Math.min(50, Math.max(1, opts?.limit ?? 24));
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (opts?.type) params.set("type", opts.type);
  if (opts?.category) params.set("category", opts.category);

  const data = await resourceFetch<ResourceListResponse>(
    `/v1/public/resources?${params.toString()}`,
    ["resources", opts?.type ? `resources:${opts.type}` : "resources:all"],
  );

  if (!data || !Array.isArray(data.items)) {
    return { items: [], total: 0, page, limit };
  }

  return data;
}

export async function getResourceBySlug(slug: string): Promise<ResourceDetail | null> {
  if (!slug) return null;
  return resourceFetch<ResourceDetail>(
    `/v1/public/resources/${encodeURIComponent(slug)}`,
    ["resources", `resource:${slug}`],
  );
}

export function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 10 ? 1 : 2)} MB`;
}

export function formatResourceDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function getFileFormatLabel(fileName?: string | null): string {
  const clean = (fileName ?? "").trim();
  const dot = clean.lastIndexOf(".");
  if (dot <= 0 || dot === clean.length - 1) return "Document";
  return clean.slice(dot + 1).toUpperCase();
}
