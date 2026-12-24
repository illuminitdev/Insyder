import Link from "next/link";
import { FiArrowRight, FiFileText, FiZap } from "react-icons/fi";
import { formatFileSize, formatResourceDate, getFileFormatLabel, type ResourceSummary, type ResourceType } from "@/lib/resources";

interface Props {
  type: ResourceType;
  items: ResourceSummary[];
  total: number;
  page: number;
  limit: number;
  activeCategory?: string;
}

export default function ResourcesListingView({
  type,
  items,
  total,
  page,
  limit,
  activeCategory,
}: Props) {
  const isGuide = type === "guide";
  const basePath = isGuide ? "/guides" : "/signals";
  const kicker = isGuide ? "Free Guides" : "Free Signals";
  const heading = isGuide
    ? "Practical guides and frameworks for B2B revenue teams."
    : "Sample buying signals and account intelligence reports.";
  const sub = isGuide
    ? "Download step-by-step guides on account discovery, signal monitoring, and outbound execution."
    : "Explore ready-to-use signal snapshots and account lists. Submit the form on any signal to download immediately.";

  const categories = Array.from(
    new Set(items.map((item) => item.category?.trim()).filter((c): c is string => Boolean(c))),
  );
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <>
      <section className="pg-hero dk blog-index-hero" aria-labelledby="res-h">
        <div className="w">
          <span className="kick" style={{ display: "block", marginTop: "28px" }}>
            {kicker}
          </span>
          <h1 className="h1" id="res-h">
            {heading}
          </h1>
          <p className="sub">{sub}</p>
          <div className="row">
            <Link className="btn b-hi" href={isGuide ? "/signals" : "/guides"}>
              {isGuide ? "Browse Free Signals" : "Browse Free Guides"}
            </Link>
            <Link className="btn b-ln" href="/demo">
              Book a demo
            </Link>
          </div>
        </div>
      </section>

      <section className="sec blog-list-sec" aria-label={kicker}>
        <div className="w">
          {(categories.length > 0 || activeCategory) && (
            <nav className="blog-tags" aria-label="Filter by category">
              <Link href={basePath} className={!activeCategory ? "blog-tag cur" : "blog-tag"}>
                All {isGuide ? "guides" : "signals"}
              </Link>
              {activeCategory && !categories.includes(activeCategory) && (
                <Link
                  href={`${basePath}?category=${encodeURIComponent(activeCategory)}`}
                  className="blog-tag cur"
                >
                  {activeCategory}
                </Link>
              )}
              {categories.map((cat) => (
                <Link
                  key={cat}
                  href={`${basePath}?category=${encodeURIComponent(cat)}`}
                  className={activeCategory === cat ? "blog-tag cur" : "blog-tag"}
                >
                  {cat}
                </Link>
              ))}
            </nav>
          )}

          {items.length === 0 ? (
            <div className="blog-empty">
              <span className="kick">Coming soon</span>
              <h2>
                No {isGuide ? "guides" : "signals"} published
                {activeCategory ? ` in “${activeCategory}”` : ""} yet.
              </h2>
              <p>
                {activeCategory
                  ? "Try clearing the category filter or check back shortly."
                  : `New ${isGuide ? "guides" : "signals"} are published from the Insyder portal. Check back soon.`}
              </p>
              {activeCategory ? (
                <Link className="btn b-ink" href={basePath}>
                  View all {isGuide ? "guides" : "signals"}
                </Link>
              ) : (
                <Link className="btn b-ink" href="/product">
                  Explore the product
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="blog-grid">
                {items.map((item) => {
                  const detailHref = `${basePath}/${item.slug}`;
                  const formatLabel = getFileFormatLabel(item.fileName);
                  const sizeText = formatFileSize(item.fileSize);
                  const dateText = formatResourceDate(item.publishedAt);

                  return (
                    <article key={item.id} className="blog-card res-card">
                      {item.coverImageUrl ? (
                        <Link href={detailHref} className="blog-thumb" tabIndex={-1} aria-hidden="true">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.coverImageUrl} alt={item.title} />
                        </Link>
                      ) : (
                        <Link href={detailHref} className="res-thumb-fallback" tabIndex={-1} aria-hidden="true">
                          {isGuide ? <FiFileText size={32} /> : <FiZap size={32} />}
                          <span>{isGuide ? "Free Guide" : "Free Signal"}</span>
                        </Link>
                      )}

                      <div className="blog-card-body">
                        <div className="blog-meta">
                          {item.category && <span className="blog-cat">{item.category}</span>}
                          {dateText && <time dateTime={item.publishedAt}>{dateText}</time>}
                        </div>

                        <h2 className="blog-card-title">
                          <Link href={detailHref}>{item.title}</Link>
                        </h2>

                        {item.description && <p className="blog-card-excerpt">{item.description}</p>}

                        <div className="blog-card-foot">
                          <span className="res-file-meta">
                            <FiFileText size={14} aria-hidden="true" style={{ flexShrink: 0 }} />
                            <span className="res-file-size">
                              {formatLabel}
                              {sizeText ? ` · ${sizeText}` : ""}
                            </span>
                          </span>
                          <Link href={detailHref} className="blog-read">
                            Get {isGuide ? "guide" : "signal"} <FiArrowRight size={14} aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <nav className="blog-pager" aria-label="Pagination">
                  {page > 1 && (
                    <Link
                      href={`${basePath}?${new URLSearchParams({
                        ...(activeCategory ? { category: activeCategory } : {}),
                        page: String(page - 1),
                      }).toString()}`}
                      className="btn b-ink"
                    >
                      Previous
                    </Link>
                  )}
                  <span className="blog-pager-info">
                    Page {page} of {totalPages}
                  </span>
                  {page < totalPages && (
                    <Link
                      href={`${basePath}?${new URLSearchParams({
                        ...(activeCategory ? { category: activeCategory } : {}),
                        page: String(page + 1),
                      }).toString()}`}
                      className="btn b-ink"
                    >
                      Next
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
