// Server-only blog data client talking to insyder-portal's public blog API.
// Uses Next.js ISR caching + on-demand revalidation via /api/blog/revalidate.

export interface BlogPostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string | null;
  authorName: string;
  authorRole: string | null;
  category: string | null;
  tags: string[];
  readingTimeMin: number;
  publishedAt: string;
  updatedAt: string;
}

export interface BlogPost extends BlogPostSummary {
  contentMd: string;
  seoTitle: string | null;
  seoDescription: string | null;
  relatedPosts?: BlogPostSummary[];
}

export interface BlogListResponse {
  posts: BlogPostSummary[];
  total: number;
  page: number;
  totalPages: number;
  tags: string[];
}

export interface BlogSlugEntry {
  slug: string;
  updatedAt: string;
}

function getPortalConfig() {
  const base = (process.env.PORTAL_API_URL ?? "").trim().replace(/\/$/, "");
  const key = (process.env.DEMO_INTAKE_KEY ?? "").trim();
  return { base, key };
}

async function blogFetch<T>(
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

export async function getBlogPosts(opts?: {
  page?: number;
  limit?: number;
  tag?: string;
}): Promise<BlogListResponse> {
  const page = Math.max(1, opts?.page ?? 1);
  const limit = Math.min(50, Math.max(1, opts?.limit ?? 10));
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (opts?.tag) params.set("tag", opts.tag);

  const data = await blogFetch<BlogListResponse>(
    `/v1/public/blog?${params.toString()}`,
    ["blog"],
  );
  if (!data) {
    return {
      posts: [],
      total: 0,
      page: 1,
      totalPages: 1,
      tags: [],
    };
  }
  const posts = [...data.posts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
  return { ...data, posts };
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  if (!slug) return null;
  return blogFetch<BlogPost>(
    `/v1/public/blog/${encodeURIComponent(slug)}`,
    ["blog", `blog:${slug}`],
  );
}

export async function getAllBlogSlugs(): Promise<BlogSlugEntry[]> {
  const data = await blogFetch<{ slugs: BlogSlugEntry[] }>(
    "/v1/public/blog/slugs",
    ["blog"],
  );
  return data?.slugs ?? [];
}

export function formatBlogDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

function normalizeForCompare(text: string): string {
  return text
    .trim()
    .replace(/^#{1,6}\s+/, "")
    .replace(/^(sponsored|opinion|analysis|exclusive)\s*:\s*/i, "")
    .replace(/\s*[-–—|]\s*(dcd|data center dynamics)$/i, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** Strips raw Markdown syntax from excerpts and removes redundant leading title/source repetitions. */
export function cleanExcerpt(raw: string, title?: string): string {
  let text = (raw ?? "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();

  // Strip leading outlet tag like "DCD " or "DCD - "
  text = text.replace(/^(dcd)\s*[-–—:]?\s+/i, "").trim();

  if (title) {
    const candidates = [
      title.trim(),
      title.trim().replace(/^(sponsored|opinion|analysis|exclusive)\s*:\s*/i, "").trim(),
    ];
    for (const candidate of candidates) {
      if (candidate && text.toLowerCase().startsWith(candidate.toLowerCase())) {
        text = text.slice(candidate.length).replace(/^[\s\-–—:|#]+/, "").trim();
        text = text.replace(/^(dcd)\s*[-–—:]?\s+/i, "").trim();
      }
    }
  }
  return text;
}

/** Removes leading Markdown lines/headings that duplicate the hero title, outlet tag, or hero excerpt. */
export function stripLeadingDuplicateTitle(md: string, title: string, excerpt?: string): string {
  const lines = (md ?? "").replace(/\r\n/g, "\n").split("\n");
  const normTitle = normalizeForCompare(title);
  const normExcerpt = excerpt ? normalizeForCompare(excerpt) : "";

  let i = 0;
  let removed = 0;
  while (i < lines.length && removed < 5) {
    const rawLine = lines[i].trim();
    if (!rawLine) {
      i++;
      continue;
    }

    const normLine = normalizeForCompare(rawLine);
    const isDuplicateTitle =
      normLine.length > 0 &&
      normTitle.length > 0 &&
      (normLine === normTitle || normLine.includes(normTitle) || normTitle.includes(normLine));
    const isDuplicateExcerpt =
      normExcerpt.length > 20 &&
      (normLine === normExcerpt || normLine.startsWith(normExcerpt.slice(0, 60)));

    if (isDuplicateTitle || isDuplicateExcerpt) {
      lines.splice(i, 1);
      removed++;
      continue;
    }
    break;
  }

  return lines.join("\n").trimStart();
}

export function authorInitials(name: string): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Extracts a clean plain-text preview from article Markdown (skipping duplicate titles and Source links). */
export function extractBodyPreview(
  contentMd: string,
  title: string,
  excerpt?: string,
  maxChars = 280,
): string {
  const cleanedMd = stripLeadingDuplicateTitle(contentMd, title, excerpt);
  const lines = cleanedMd
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^(\*\*)?source\s*:/i.test(l) && !/^---+$/.test(l));

  const plain = lines
    .join(" ")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= maxChars) return plain;
  const cut = plain.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 120 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}
