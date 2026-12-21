import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowRight, FiClock } from "react-icons/fi";
import { authorInitials, cleanExcerpt, extractBodyPreview, formatBlogDate, getBlogPost, getBlogPosts } from "@/lib/blog";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  path: "/blog",
  title: "Blog — Insyder",
  description:
    "Daily industry signals, market shifts and account intelligence briefings for B2B revenue teams.",
});

type SearchParams = Promise<{ page?: string; tag?: string }>;

export default async function BlogIndexPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const activeTag = sp.tag?.trim() || undefined;

  const { posts, totalPages, tags } = await getBlogPosts({ page, limit: 10, tag: activeTag });

  const showFeatured = page === 1 && !activeTag && posts.length > 1;
  const featured = showFeatured ? posts[0] : null;
  const gridPosts = showFeatured ? posts.slice(1) : posts;

  const featuredFull = featured ? await getBlogPost(featured.slug) : null;
  const featuredExcerpt = featured ? cleanExcerpt(featured.excerpt, featured.title) : "";
  const featuredBodyPreview =
    featured && featuredFull?.contentMd
      ? extractBodyPreview(featuredFull.contentMd, featured.title, featuredExcerpt, 280)
      : "";
  const featuredSummary =
    featuredBodyPreview && (featuredExcerpt.length < 140 || featuredExcerpt.endsWith("..."))
      ? featuredBodyPreview
      : featuredExcerpt;

  return (
    <>
      <section className="pg-hero dk blog-index-hero" aria-labelledby="blog-h">
        <div className="w">
          <span className="kick" style={{ display: "block", marginTop: "28px" }}>
            Insyder Blog
          </span>
          <h1 className="h1" id="blog-h">
            Industry signals, market shifts and account intelligence.
          </h1>
          <p className="sub">
            Daily briefings on the infrastructure, technology and buying signals shaping B2B markets—so your team knows when to act.
          </p>
          <div className="row">
            <Link className="btn b-hi" href="/demo">
              Book a demo
            </Link>
            <Link className="btn b-ln" href="/product">
              Explore the product
            </Link>
          </div>
        </div>
      </section>

      <section className="sec blog-list-sec" aria-label="Blog articles">
        <div className="w">
          {tags.length > 0 && (
            <nav className="blog-tags" aria-label="Filter by topic">
              <Link href="/blog" className={!activeTag ? "blog-tag cur" : "blog-tag"}>
                All topics
              </Link>
              {tags.map((t) => (
                <Link
                  key={t}
                  href={`/blog?tag=${encodeURIComponent(t)}`}
                  className={activeTag === t ? "blog-tag cur" : "blog-tag"}
                >
                  {t}
                </Link>
              ))}
            </nav>
          )}

          {posts.length === 0 ? (
            <div className="blog-empty">
              <span className="kick">Coming soon</span>
              <h2>No articles published{activeTag ? ` for “${activeTag}”` : ""} yet.</h2>
              <p>
                {activeTag
                  ? "Try clearing the topic filter or check back shortly."
                  : "New articles are published daily from the Insyder portal. Check back soon."}
              </p>
              {activeTag ? (
                <Link className="btn b-ink" href="/blog">
                  View all articles
                </Link>
              ) : (
                <Link className="btn b-ink" href="/product">
                  Explore the product
                </Link>
              )}
            </div>
          ) : (
            <>
              {featured && (
                <article className="blog-featured">
                  {featured.coverImageUrl && (
                    <Link href={`/blog/${featured.slug}`} className="blog-featured-img" tabIndex={-1} aria-hidden="true">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={featured.coverImageUrl} alt="" />
                    </Link>
                  )}
                  <div className="blog-featured-body">
                    <div className="blog-meta">
                      <span className="blog-cat">Latest</span>
                      {featured.category && <span className="blog-cat">{featured.category}</span>}
                      <time dateTime={featured.publishedAt}>{formatBlogDate(featured.publishedAt)}</time>
                      <span className="blog-rt">
                        <FiClock size={13} aria-hidden="true" /> {featured.readingTimeMin} min read
                      </span>
                    </div>
                    <h2 className="blog-featured-title">
                      <Link href={`/blog/${featured.slug}`}>{featured.title}</Link>
                    </h2>
                    {featuredSummary && <p className="blog-card-excerpt">{featuredSummary}</p>}
                    {featured.tags.filter((t) => t.toLowerCase() !== featured.category?.toLowerCase()).length > 0 && (
                      <div className="blog-card-tags">
                        {featured.tags
                          .filter((t) => t.toLowerCase() !== featured.category?.toLowerCase())
                          .slice(0, 3)
                          .map((t) => (
                            <Link key={t} href={`/blog?tag=${encodeURIComponent(t)}`} className="blog-mini-tag">
                              #{t}
                            </Link>
                          ))}
                      </div>
                    )}
                    <div className="blog-card-foot">
                      <span className="blog-author-pill">
                        <span className="blog-avatar" aria-hidden="true">
                          {authorInitials(featured.authorName)}
                        </span>
                        <span>
                          {featured.authorName}
                          {featured.authorRole && <span className="blog-author-sub">{featured.authorRole}</span>}
                        </span>
                      </span>
                      <Link href={`/blog/${featured.slug}`} className="blog-read">
                        Read article <FiArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              <div className="blog-grid">
                {gridPosts.map((post) => {
                  const excerpt = cleanExcerpt(post.excerpt, post.title);
                  return (
                    <article key={post.id} className="blog-card">
                      {post.coverImageUrl && (
                        <Link href={`/blog/${post.slug}`} className="blog-thumb" tabIndex={-1} aria-hidden="true">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={post.coverImageUrl} alt="" loading="lazy" />
                        </Link>
                      )}
                      <div className="blog-card-body">
                        <div className="blog-meta">
                          {post.category && <span className="blog-cat">{post.category}</span>}
                          <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
                          <span className="blog-rt">
                            <FiClock size={13} aria-hidden="true" /> {post.readingTimeMin} min read
                          </span>
                        </div>
                        <h2 className="blog-card-title">
                          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                        </h2>
                        {excerpt && <p className="blog-card-excerpt">{excerpt}</p>}
                        <div className="blog-card-foot">
                          <span className="blog-author-pill">
                            <span className="blog-avatar" aria-hidden="true">
                              {authorInitials(post.authorName)}
                            </span>
                            {post.authorName}
                          </span>
                          <Link href={`/blog/${post.slug}`} className="blog-read">
                            Read <FiArrowRight size={14} aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          {totalPages > 1 && (
            <nav className="blog-pager" aria-label="Pagination">
              {page > 1 ? (
                <Link
                  className="btn b-gh"
                  href={`/blog?page=${page - 1}${activeTag ? `&tag=${encodeURIComponent(activeTag)}` : ""}`}
                >
                  Previous
                </Link>
              ) : (
                <span />
              )}
              <span className="blog-pager-info">
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Link
                  className="btn b-gh"
                  href={`/blog?page=${page + 1}${activeTag ? `&tag=${encodeURIComponent(activeTag)}` : ""}`}
                >
                  Next
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
