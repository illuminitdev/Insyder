import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiArrowRight, FiClock } from "react-icons/fi";
import {
  authorInitials,
  cleanExcerpt,
  formatBlogDate,
  getAllBlogSlugs,
  getBlogPost,
  stripLeadingDuplicateTitle,
} from "@/lib/blog";
import { MarkdownContent, extractHeadings } from "@/lib/markdown";
import { SITE_NAME, SITE_URL, blogPostingJsonLd, jsonLdScript } from "@/lib/seo";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const slugs = await getAllBlogSlugs();
  return slugs.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) {
    return { title: "Article not found — Insyder" };
  }

  const title = post.seoTitle || `${post.title} — ${SITE_NAME}`;
  const description = post.seoDescription || cleanExcerpt(post.excerpt, post.title) || post.title;
  const url = `${SITE_URL}/blog/${post.slug}`;
  const ogImage = post.coverImageUrl || "/opengraph-image";

  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: [post.authorName],
      tags: post.tags,
      locale: "en_GB",
      images: [{ url: ogImage, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function BlogArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  const heroExcerpt = cleanExcerpt(post.excerpt, post.title);
  const bodyMd = stripLeadingDuplicateTitle(post.contentMd, post.title, heroExcerpt);
  const headings = extractHeadings(bodyMd);

  const jsonLd = blogPostingJsonLd({
    title: post.title,
    description: post.seoDescription || heroExcerpt || post.title,
    slug: post.slug,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    authorName: post.authorName,
    coverImageUrl: post.coverImageUrl,
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />

      <article>
        <header className="pg-hero dk blog-post-hero">
          <div className="w blog-article-wrap">
            <Link href="/blog" className="blog-back">
              <FiArrowLeft size={15} aria-hidden="true" /> Back to all articles
            </Link>
            <div className="blog-post-meta">
              {post.category && <span className="blog-cat">{post.category}</span>}
              <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
              <span className="blog-rt">
                <FiClock size={13} aria-hidden="true" /> {post.readingTimeMin} min read
              </span>
            </div>
            <h1 className="h1">{post.title}</h1>
            {heroExcerpt && <p className="sub">{heroExcerpt}</p>}
            <div className="blog-post-author">
              <span className="blog-avatar blog-avatar-dk" aria-hidden="true">
                {authorInitials(post.authorName)}
              </span>
              <div>
                <strong>{post.authorName}</strong>
                {post.authorRole && <span className="blog-author-role">{post.authorRole}</span>}
              </div>
            </div>
          </div>
        </header>

        <section className="sec blog-body-sec">
          <div className="w blog-article-wrap">
            <div className={headings.length >= 2 ? "blog-article-grid" : "blog-article-single"}>
              <div className="blog-sheet">
                {post.coverImageUrl && (
                  <figure className="blog-cover">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.coverImageUrl} alt={post.title} />
                  </figure>
                )}

                <MarkdownContent content={bodyMd} />

                {post.tags.length > 0 && (
                  <div className="blog-post-tags" aria-label="Article topics">
                    {post.tags.map((tag) => (
                      <Link key={tag} href={`/blog?tag=${encodeURIComponent(tag)}`} className="blog-tag">
                        #{tag}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {headings.length >= 2 && (
                <aside className="blog-sidebar" aria-label="Article navigation">
                  <nav className="blog-toc" aria-label="In this article">
                    <span className="kick">In this article</span>
                    <ol className="blog-toc-list">
                      {headings.map((h) => (
                        <li key={h.id}>
                          <a href={`#${h.id}`}>{h.text}</a>
                        </li>
                      ))}
                    </ol>
                  </nav>

                  <div className="blog-side-cta dk">
                    <span className="kick">Insyder</span>
                    <h3>Turn signals like this into pipeline.</h3>
                    <p>
                      Discover accounts showing buying signals, see the evidence and brief your team automatically.
                    </p>
                    <Link className="btn b-hi" href="/demo" style={{ width: "100%", minHeight: "42px" }}>
                      Book a demo
                    </Link>
                  </div>
                </aside>
              )}
            </div>
          </div>
        </section>
      </article>

      {post.relatedPosts && post.relatedPosts.length > 0 && (
        <section className="sec blog-related-sec" aria-labelledby="related-heading">
          <div className="w">
            <div className="blog-related-head">
              <div>
                <span className="kick">Keep reading</span>
                <h2 className="h2" id="related-heading">
                  More from Insyder
                </h2>
              </div>
              <Link href="/blog" className="blog-read">
                View all articles <FiArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <div className="blog-grid blog-grid-auto">
              {post.relatedPosts.map((rel) => {
                const relExcerpt = cleanExcerpt(rel.excerpt, rel.title);
                return (
                  <article key={rel.id} className="blog-card">
                    <div className="blog-card-body">
                      <div className="blog-meta">
                        {rel.category && <span className="blog-cat">{rel.category}</span>}
                        <time dateTime={rel.publishedAt}>{formatBlogDate(rel.publishedAt)}</time>
                      </div>
                      <h3 className="blog-card-title">
                        <Link href={`/blog/${rel.slug}`}>{rel.title}</Link>
                      </h3>
                      {relExcerpt && <p className="blog-card-excerpt">{relExcerpt}</p>}
                      <div className="blog-card-foot">
                        <span className="blog-author-pill">
                          <span className="blog-avatar" aria-hidden="true">
                            {authorInitials(rel.authorName)}
                          </span>
                          {rel.authorName}
                        </span>
                        <Link href={`/blog/${rel.slug}`} className="blog-read">
                          Read <FiArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="sec dk" aria-label="Get started">
        <div className="w center">
          <span className="kick">See Insyder in action</span>
          <h2 className="h2">Walk into every first meeting prepared.</h2>
          <p className="lead center">
            Spot buying signals early, keep the evidence and brief your team before they reach out.
          </p>
          <div className="row" style={{ justifyContent: "center", marginTop: "28px" }}>
            <Link className="btn b-hi" href="/demo">
              Book a demo
            </Link>
            <Link className="btn b-ln" href="/product">
              Explore the product
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
