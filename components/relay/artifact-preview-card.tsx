import { ArrowUpRightIcon } from "lucide-react";

/** The thumbnail reads as the artifact inside: a slide, a document page, or a sheet. */
export type ArtifactThumb =
  | { kind: "slide"; artwork: string; number: string }
  | { kind: "document" }
  | { kind: "sheet" };

export type ArtifactPreviewCardProps = {
  title: string;
  meta: string;
  thumb: ArtifactThumb;
};

function Thumb({ thumb }: { thumb: ArtifactThumb }) {
  if (thumb.kind === "slide") {
    return (
      <span className="rs-card-thumb rs-card-thumb-slide" style={{ background: thumb.artwork }}>
        <span className="rs-card-thumb-rule" />
        <span className="rs-card-thumb-line" />
        <span className="rs-card-thumb-line rs-card-thumb-line-short" />
        <span className="rs-card-thumb-number">{thumb.number}</span>
      </span>
    );
  }
  if (thumb.kind === "document") {
    return (
      <span className="rs-card-thumb rs-card-thumb-paper rs-card-thumb-page">
        <span className="rs-card-thumb-page-title">Tidal Pools</span>
        <span className="rs-card-thumb-page-line" />
        <span className="rs-card-thumb-page-line rs-card-thumb-page-line-short" />
        <span className="rs-card-thumb-page-figure" />
      </span>
    );
  }
  return (
    <span className="rs-card-thumb rs-card-thumb-paper">
      <span className="rs-card-thumb-grid">
        {Array.from({ length: 9 }, (_, i) => (
          <span data-fill={i === 1} key={i} />
        ))}
      </span>
    </span>
  );
}

/** The rich in-chat card: a thumbnail of the artifact, its title, and its file metadata. */
export function ArtifactPreviewCard({ title, meta, thumb }: ArtifactPreviewCardProps) {
  return (
    <button className="rs-card" type="button">
      <Thumb thumb={thumb} />
      <span className="rs-card-text">
        <span className="rs-card-title">{title}</span>
        <span className="rs-card-meta">{meta}</span>
      </span>
      <ArrowUpRightIcon className="rs-card-arrow" size={15} strokeWidth={1.6} />
    </button>
  );
}
