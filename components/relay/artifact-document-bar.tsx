import { XIcon } from "lucide-react";

export type ArtifactDocumentBarProps = {
  /** The artifact type, shown as a small clay chip. */
  typeLabel: string;
  title: string;
  /** File facts. The component owns the `·` separator. */
  meta: readonly string[];
  /** Closes the window. Absent in the preview, where the button stays inert. */
  onClose?: () => void;
};

/** The slim paper bar above the stage: what this file is, and what you can do to it. */
export function ArtifactDocumentBar({
  typeLabel,
  title,
  meta,
  onClose,
}: ArtifactDocumentBarProps) {
  return (
    <div className="rs-docbar">
      <span className="rs-type-chip">{typeLabel}</span>
      <span className="rs-docbar-text">
        <span className="rs-docbar-title">{title}</span>
        <span className="rs-docbar-meta">{meta.join(" · ")}</span>
      </span>
      <div className="rs-docbar-actions">
        <button aria-label="Close artifact" className="rs-action" onClick={onClose} type="button">
          <XIcon size={15} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
