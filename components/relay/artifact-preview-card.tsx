import { AlertTriangleIcon, ArrowUpRightIcon } from "lucide-react";

/** The thumbnail reads as the artifact inside: a slide, a page, a sheet, code, a map, a web, a scene. */
export type ArtifactThumb =
  | { kind: "slide"; artwork: string; number: string }
  | { kind: "document" }
  | { kind: "sheet" }
  | { kind: "code" }
  | { kind: "map" }
  | { kind: "diagram" }
  | { kind: "scene" };

/** The three states the card can sit in. `ready` is the resting state. */
export type ArtifactCardStatus = "ready" | "streaming" | "failed";

export type ArtifactPreviewCardProps = {
  title: string;
  meta: string;
  thumb: ArtifactThumb;
  status?: ArtifactCardStatus;
  /** Replaces the meta line while streaming, e.g. `Writing 4 of 8 slides`. */
  progressLabel?: string;
  /** 0–1. Drives the clay bar under a streaming card. */
  progress?: number;
  /** Opens the artifact window. The design preview omits it and stays inert. */
  onOpen?: () => void;
};

const CODE_LINES = ["kw", "str", "pl", "num", "pl"] as const;

const FAILED_META = "Preview failed · open to inspect";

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

  if (thumb.kind === "sheet") {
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

  if (thumb.kind === "code") {
    return (
      <span className="rs-card-thumb rs-card-thumb-code">
        {CODE_LINES.map((kind, i) => (
          <span className={`rs-card-code-line rs-card-code-${kind}`} key={i} />
        ))}
      </span>
    );
  }

  if (thumb.kind === "map") {
    return (
      <span className="rs-card-thumb">
        <svg aria-hidden="true" viewBox="0 0 64 44">
          <rect fill="#0d1117" height="44" width="64" />
          <path
            d="M0 33 L18 21 L30 25 L64 10 L64 44 L0 44 Z"
            fill="#1c1f24"
            stroke="#2e323a"
            strokeWidth="1"
          />
          <path d="M0 33 L18 21" fill="none" stroke="#2e323a" strokeWidth="1" />
          <circle cx="21" cy="26" fill="#b9553a" r="2.4" />
          <circle cx="29" cy="15" fill="#b9553a" r="2.4" />
          <circle cx="45" cy="21" fill="#b9553a" r="2.4" />
        </svg>
      </span>
    );
  }

  if (thumb.kind === "diagram") {
    return (
      <span className="rs-card-thumb">
        <svg aria-hidden="true" viewBox="0 0 64 44">
          <rect fill="var(--studio-paper-2)" height="44" width="64" />
          <g stroke="#c3b9a6" strokeWidth="1">
            <line x1="32" x2="15" y1="9" y2="22" />
            <line x1="32" x2="49" y1="9" y2="22" />
            <line x1="15" x2="25" y1="22" y2="35" />
            <line x1="49" x2="39" y1="22" y2="35" />
            <line x1="25" x2="39" y1="35" y2="35" />
          </g>
          <g fill="var(--studio-paper)" stroke="#a89e8b" strokeWidth="1">
            <circle cx="32" cy="9" r="3.6" />
            <circle cx="15" cy="22" r="3.6" />
            <circle cx="49" cy="22" r="3.6" />
            <circle cx="25" cy="35" r="3.6" />
            <circle cx="39" cy="35" r="3.6" />
          </g>
          <circle cx="32" cy="9" fill="var(--studio-clay)" r="3.6" />
        </svg>
      </span>
    );
  }

  return (
    <span className="rs-card-thumb">
      <svg aria-hidden="true" viewBox="0 0 64 44">
        <rect fill="#0e1015" height="44" width="64" />
        <path d="M8 20 L32 30 L32 39 L8 29 Z" fill="#212429" />
        <path d="M56 20 L32 30 L32 39 L56 29 Z" fill="#1a1d21" />
        <path d="M32 10 L56 20 L32 30 L8 20 Z" fill="#2b2e34" stroke="#3a3e46" strokeWidth="1" />
        <path d="M32 14 L44 19 L32 24 L20 19 Z" fill="#1b2e38" />
        <line stroke="#7fa3ad" strokeDasharray="2 2" x1="20" x2="44" y1="19" y2="19" />
      </svg>
    </span>
  );
}

/**
 * The in-chat artifact card. One component for all seven artifacts and all three states: the thumb
 * stays, only the second line and the bottom edge change.
 */
export function ArtifactPreviewCard({
  title,
  meta,
  thumb,
  status = "ready",
  progressLabel,
  progress = 0,
  onOpen,
}: ArtifactPreviewCardProps) {
  const streaming = status === "streaming";
  const failed = status === "failed";
  const percent = Math.round(Math.min(Math.max(progress, 0), 1) * 100);

  return (
    <button
      aria-label={`Open ${title} artifact`}
      className="rs-card"
      data-status={status}
      onClick={onOpen}
      type="button"
    >
      <span className="rs-card-media">
        <Thumb thumb={thumb} />
        {failed ? (
          <span aria-hidden="true" className="rs-card-fail">
            <AlertTriangleIcon size={9} strokeWidth={2.6} />
          </span>
        ) : null}
      </span>

      <span className="rs-card-text">
        <span className="rs-card-title">{title}</span>
        <span className="rs-card-meta">
          {failed ? FAILED_META : streaming ? (progressLabel ?? meta) : meta}
        </span>
      </span>

      <ArrowUpRightIcon className="rs-card-arrow" size={15} strokeWidth={1.6} />

      {streaming ? (
        <span aria-hidden="true" className="rs-card-progress">
          <span style={{ transform: `scaleX(${percent / 100})` }} />
        </span>
      ) : null}
    </button>
  );
}
