import {
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileTextIcon,
  Share2Icon,
  XIcon,
} from "lucide-react";

import { ARTIFACT_TITLE, DECK, FILE_META, SLIDE_COUNT } from "@/components/relay/mock-data";
import { ARTIFACT_TABS, type ArtifactTab } from "@/components/relay/artifact-tabs";

const ACTIONS = [
  { id: "copy", label: "Copy", icon: CopyIcon },
  { id: "download", label: "Download", icon: DownloadIcon },
  { id: "open", label: "Open", icon: ExternalLinkIcon },
  { id: "share", label: "Share", icon: Share2Icon },
] as const;

const filmstrip = DECK.slice(0, 4);

/**
 * The mobile artifact sheet, after: a full-screen paper sheet with a drag handle, the document bar,
 * the tabs, the slide fitted to the width, a collapsed filmstrip, and the action bar on paper.
 */
export function MobileSheet({
  active = "preview",
  index = 0,
}: {
  active?: ArtifactTab;
  index?: number;
}) {
  const slide = DECK[Math.min(index, DECK.length - 1)];

  return (
    <div className="relay-studio rs-mobile rs-shell">
      <div aria-label={`${ARTIFACT_TITLE} artifact`} className="rs-sheet" role="dialog">
        <div className="rs-sheet-grab">
          <span aria-hidden="true" className="rs-sheet-handle" />
        </div>

        <div className="rs-sheet-head">
          <span className="rs-type-chip">Slides</span>
          <span className="rs-sheet-text">
            <span className="rs-sheet-title">{ARTIFACT_TITLE}</span>
            <span className="rs-sheet-meta">{FILE_META}</span>
          </span>
          <div className="rs-sheet-head-actions">
            <button aria-label="Download artifact" className="rs-action" type="button">
              <DownloadIcon size={15} strokeWidth={1.6} />
            </button>
            <button aria-label="Close artifact" className="rs-action" type="button">
              <XIcon size={16} strokeWidth={1.6} />
            </button>
          </div>
        </div>

        <div className="rs-sheet-tabs">
          <div aria-label="Artifact view" className="rs-tabs rs-tabs-compact" role="tablist">
            {ARTIFACT_TABS.map(([id, label]) => (
              <button
                aria-selected={active === id}
                className="rs-tab"
                key={id}
                role="tab"
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          <span className="rs-version">
            <span aria-hidden="true" className="rs-version-dot" />
            v1 · saved
          </span>
        </div>

        <div className="rs-sheet-stage">
          <article className="rs-sheet-slide" style={{ background: slide.artwork }}>
            <span aria-hidden="true" className="rs-slide-rule" />
            <h2 className="rs-slide-title">{slide.title}</h2>
            <p className="rs-slide-subtitle">{slide.subtitle}</p>
          </article>
          <span className="rs-sheet-count">
            {slide.number} / {String(SLIDE_COUNT).padStart(2, "0")}
          </span>
        </div>

        <div aria-label="Slides" className="rs-sheet-film" role="list">
          {filmstrip.map((item, i) => (
            <div className="rs-sheet-film-item" data-active={i === index} key={item.id} role="listitem">
              <span className="rs-sheet-film-thumb" style={{ background: item.artwork }}>
                <span className="rs-film-number">{item.number}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="rs-sheet-actions">
          {ACTIONS.map(({ id, label, icon: Icon }) => (
            <button className="rs-sheet-action" key={id} type="button">
              <Icon size={16} strokeWidth={1.7} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The mobile sheet, before: the plain white dialog the old app opened. Same slide, same file, no
 * paper, no handle, no action bar.
 */
export function MobileSheetBefore() {
  const slide = DECK[0];

  return (
    <div className="rs-mobile-before">
      <div className="rs-before-sheet" role="dialog">
        <header className="rs-before-sheet-head">
          <FileTextIcon aria-hidden="true" size={16} strokeWidth={1.7} />
          <span>{ARTIFACT_TITLE}</span>
          <button aria-label="Close artifact" className="rs-before-sheet-close" type="button">
            <XIcon size={16} strokeWidth={1.8} />
          </button>
        </header>
        <div className="rs-before-sheet-body">
          <div className="rs-before-slide">
            <h3>{slide.title}</h3>
            <p>{slide.subtitle}</p>
          </div>
        </div>
        <footer className="rs-before-sheet-foot">
          <button className="rs-before-sheet-button" type="button">
            Close
          </button>
        </footer>
      </div>
    </div>
  );
}
