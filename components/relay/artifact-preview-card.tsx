import { ArrowUpRightIcon } from "lucide-react";

export type ArtifactPreviewCardProps = {
  title: string;
  meta: string;
  /** The slide artwork gradient, so the thumbnail reads as the deck inside. */
  artwork: string;
  number: string;
};

/** The rich in-chat card: a thumbnail of the artifact, its title, and its file metadata. */
export function ArtifactPreviewCard({
  title,
  meta,
  artwork,
  number,
}: ArtifactPreviewCardProps) {
  return (
    <button className="rs-card" type="button">
      <span className="rs-card-thumb" style={{ background: artwork }}>
        <span className="rs-card-thumb-rule" />
        <span className="rs-card-thumb-line" />
        <span className="rs-card-thumb-line rs-card-thumb-line-short" />
        <span className="rs-card-thumb-number">{number}</span>
      </span>
      <span className="rs-card-text">
        <span className="rs-card-title">{title}</span>
        <span className="rs-card-meta">{meta}</span>
      </span>
      <ArrowUpRightIcon className="rs-card-arrow" size={15} strokeWidth={1.6} />
    </button>
  );
}
