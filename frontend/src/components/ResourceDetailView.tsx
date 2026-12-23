import Link from "next/link";
import { FiArrowLeft, FiFileText, FiZap } from "react-icons/fi";
import ResourceRequestForm from "@/components/ResourceRequestForm";
import { formatFileSize, formatResourceDate, getFileFormatLabel, type ResourceDetail } from "@/lib/resources";

interface Props {
  resource: ResourceDetail;
}

export default function ResourceDetailView({ resource }: Props) {
  const isGuide = resource.type === "guide";
  const backHref = isGuide ? "/guides" : "/signals";
  const backLabel = isGuide ? "Back to Free Guides" : "Back to Free Signals";
  const sizeText = formatFileSize(resource.fileSize);
  const formatLabel = getFileFormatLabel(resource.fileName);
  const dateText = formatResourceDate(resource.publishedAt);

  return (
    <>
      <section className="pg-hero dk blog-post-hero">
        <div className="w">
          <Link href={backHref} className="blog-back">
            <FiArrowLeft size={15} aria-hidden="true" /> {backLabel}
          </Link>
          <div className="blog-post-meta">
            <span className="blog-cat">{isGuide ? "Free Guide" : "Free Signal"}</span>
            {resource.category && <span className="blog-cat">{resource.category}</span>}
            {dateText && <time dateTime={resource.publishedAt}>{dateText}</time>}
          </div>
          <h1 className="h1">{resource.title}</h1>
          {resource.description && <p className="sub">{resource.description}</p>}
        </div>
      </section>

      <section className="sec res-detail-sec">
        <div className="w res-detail-grid">
          <div className="res-detail-info">
            {resource.coverImageUrl ? (
              <figure className="res-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={resource.coverImageUrl} alt={resource.title} />
              </figure>
            ) : (
              <div className="res-cover-placeholder">
                {isGuide ? <FiFileText size={44} aria-hidden="true" /> : <FiZap size={44} aria-hidden="true" />}
                <span>{isGuide ? "Insyder Free Guide" : "Insyder Free Signal"}</span>
              </div>
            )}

            <div className="res-file-card">
              <div className="res-file-card-icon">
                <FiFileText size={22} aria-hidden="true" />
              </div>
              <div>
                <strong>
                  {formatLabel}
                  {sizeText ? ` · ${sizeText}` : ""}
                </strong>
                <span>
                  Instant download &amp; email delivery after submitting the form
                </span>
              </div>
            </div>
          </div>

          <div className="res-detail-form">
            <ResourceRequestForm
              slug={resource.slug}
              resourceType={resource.type}
              fileName={resource.fileName}
              fileSizeText={sizeText}
              formHeading={resource.formHeading}
              formFieldsJson={resource.formFieldsJson}
            />
          </div>
        </div>
      </section>
    </>
  );
}
