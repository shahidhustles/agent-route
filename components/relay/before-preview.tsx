import {
  ArchiveIcon,
  ArrowUpIcon,
  ChevronRightIcon,
  FileTextIcon,
  PencilIcon,
  XIcon,
} from "lucide-react";

import { ArtifactCard } from "@/components/assistant-ui/elements/artifact-card";
import { CodeView } from "@/components/blocks/code/code-view";
import { DiagramCanvas } from "@/components/relay/diagram-viewer";
import { MapViewer } from "@/components/relay/map-viewer";
import { SceneArtwork } from "@/components/relay/scene-viewer";
import {
  ACCOUNT,
  ARTIFACT_TITLE,
  CODE,
  CONVERSATIONS,
  DECK,
  DIAGRAM,
  DOC,
  MAP,
  SCENE,
  SIDEBAR_CHATS,
  SHEET,
  SPEND,
} from "@/components/relay/mock-data";
import { RelayLogo } from "@/components/relay-logo";

import type { PreviewPage, PreviewState } from "@/lib/preview-page";

const AGENT_LABEL: Record<PreviewPage, string> = {
  slides: "Slides",
  docx: "Document",
  sheet: "Spreadsheet",
  code: "Code",
  map: "Map",
  diagram: "Diagram",
  scene: "3D scene",
};

const CARD_TITLE: Record<PreviewPage, string> = {
  slides: ARTIFACT_TITLE,
  docx: DOC.title,
  sheet: SHEET.title,
  code: CODE.file,
  map: MAP.title,
  diagram: DIAGRAM.title,
  scene: SCENE.title,
};

const usd = (value: number) => value.toLocaleString("en-US");

/** The old conversion skeleton: one grey box and three black pills. */
function BeforeSkeleton() {
  return (
    <div aria-hidden="true" className="rs-before-skeleton">
      <div className="rs-before-skeleton-frame" />
      <div className="rs-before-skeleton-pills">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

/** The old slide block: one flat card, no stage, no filmstrip. */
function BeforeSlides() {
  const titleSlide = DECK[0];
  return (
    <div className="rs-before-slide">
      <h3>{titleSlide.title}</h3>
      <p>{titleSlide.subtitle}</p>
    </div>
  );
}

/** The old document panel: office content dropped into the flat column. */
function BeforeDocument() {
  return (
    <div className="rs-before-doc">
      <h3>{DOC.title}</h3>
      <p className="rs-before-doc-sub">{DOC.subtitle}</p>
      {DOC.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <p className="rs-before-doc-quote">{DOC.quote}</p>
      <div className="rs-before-doc-figure">{DOC.figure}</div>
      <div className="rs-before-doc-notes">
        <p className="rs-before-doc-notes-label">{DOC.notes.label}</p>
        <ul>
          {DOC.notes.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>{DOC.notes.closing}</p>
      </div>
    </div>
  );
}

/** The old spreadsheet panel: a grid with no formula bar, summary, or sheet tabs. */
function BeforeSheet() {
  return (
    <table className="rs-before-table">
      <thead>
        <tr>
          {SHEET.columns.map((column) => (
            <th key={column} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SHEET.rows.map((row) => (
          <tr key={row.id}>
            <td>{row.category}</td>
            <td>{usd(row.budget)}</td>
            <td>{usd(row.actual)}</td>
            <td>{usd(row.variance)}</td>
          </tr>
        ))}
        <tr className="rs-before-table-total">
          <td>{SHEET.total.category}</td>
          <td>{usd(SHEET.total.budget)}</td>
          <td>{usd(SHEET.total.actual)}</td>
          <td>{usd(SHEET.total.variance)}</td>
        </tr>
      </tbody>
    </table>
  );
}

/**
 * The state before the redesign: the legacy classes from globals.css, the flat artifact panel, and
 * the same content as the matching after page. Nothing here is reused past the comparison shots.
 */
export function BeforePreview({
  page,
  state = "ready",
}: {
  page: PreviewPage;
  state?: PreviewState;
}) {
  const conversation = CONVERSATIONS[page];
  const loading = state === "loading";

  return (
    <div className="chat-app">
      <aside aria-label="Navigation" className="chat-sidebar">
        <div className="sidebar-brand">
          <RelayLogo />
          <span>Relay</span>
        </div>
        <button className="nav-button" type="button">
          <PencilIcon size={17} />
          New chat
        </button>
        <button className="nav-button" type="button">
          <ArchiveIcon size={17} />
          Recorded artifacts
        </button>
        <div className="sidebar-chats">
          <p className="section-label">Chats</p>
          {SIDEBAR_CHATS[page].map((chat) => (
            <div className="rs-before-chat" key={chat.id}>
              {chat.title}
            </div>
          ))}
        </div>
        <div className="sidebar-spend">
          <p className="section-label">Spend</p>
          <div className="spend-line">
            <span>
              {SPEND.used} of {SPEND.cap}
            </span>
          </div>
        </div>
        <div className="sidebar-account">
          <div className="sidebar-footer">
            <span className="rs-before-avatar">{ACCOUNT.name.slice(0, 1)}</span>
            <div>
              <span>{ACCOUNT.name}</span>
              <p>{ACCOUNT.email}</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="chat-main">
        <header className="chat-header">
          <span>
            Relay <span className="header-subtitle">Chat</span>
          </span>
          <button aria-label="New chat" className="icon-button ml-auto" type="button">
            <PencilIcon size={18} />
          </button>
        </header>
        <div className="chat-split flex h-full min-h-0 flex-row overflow-hidden">
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="chat-thread">
              <div className="chat-viewport">
                <div className="chat-column">
                  <div className="chat-messages">
                    <div className="user-message">{conversation.user}</div>
                    <div className="assistant-message">
                      <p>{conversation.assistant}</p>
                      <div className="agent-steps">
                        {conversation.steps.map((step) => (
                          <div className="agent-step" key={step.id}>
                            <ChevronRightIcon size={14} />
                            {step.text}
                          </div>
                        ))}
                      </div>
                      <div className="artifact-card-button">
                        {state === "streaming" ? (
                          <ArtifactCard generating meta="" title={CARD_TITLE[page]} words={184} />
                        ) : (
                          <ArtifactCard
                            meta={
                              state === "failed"
                                ? "Preview failed · open to inspect"
                                : "Click to open preview"
                            }
                            title={CARD_TITLE[page]}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="chat-footer">
                    <div className="chat-composer">
                      <textarea
                        aria-label="Message Relay"
                        className="chat-input"
                        placeholder="Message Relay"
                        rows={1}
                      />
                      <div className="composer-controls">
                        <button className="agent-toggle active" type="button">
                          <span className="toggle-track">
                            <span />
                          </span>
                          Agent
                        </button>
                        <span className="mode-select">Balanced</span>
                        <button
                          aria-label="Send message"
                          className="send-button ml-auto"
                          type="button"
                        >
                          <ArrowUpIcon size={20} />
                        </button>
                      </div>
                    </div>
                    <p className="composer-note">AI can make mistakes. Check important details.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div aria-label="Artifact preview" className="artifact-panel" role="region">
            <header className="artifact-header">
              <FileTextIcon size={18} />
              <span>{AGENT_LABEL[page]}</span>
              <button aria-label="Close artifact" className="icon-button ml-auto" type="button">
                <XIcon size={18} />
              </button>
            </header>
            <div className="artifact-content">
              <div aria-label="Output view" className="mb-4 flex gap-1" role="tablist">
                <button aria-selected="true" className="tab" role="tab" type="button">
                  Rendered
                </button>
                <button aria-selected="false" className="tab" role="tab" type="button">
                  Raw output
                </button>
              </div>
              {loading ? <BeforeSkeleton /> : null}
              {page === "docx" && !loading ? <BeforeDocument /> : null}
              {page === "sheet" && !loading ? <BeforeSheet /> : null}
              {page === "slides" && !loading ? <BeforeSlides /> : null}
              {page === "code" && !loading ? <CodeView content={CODE.script} /> : null}
              {page === "map" && !loading ? (
                <div className="rs-before-embed">
                  <MapViewer chrome={false} tone="light" />
                </div>
              ) : null}
              {page === "diagram" && !loading ? (
                <div className="rs-before-embed rs-before-embed-paper">
                  <DiagramCanvas definition={DIAGRAM.definition} />
                </div>
              ) : null}
              {page === "scene" && !loading ? (
                <div className="rs-before-embed rs-before-embed-dark">
                  <SceneArtwork />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
