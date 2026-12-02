import { ArchiveIcon, ArrowUpIcon, ChevronRightIcon, FileTextIcon, PencilIcon, XIcon } from "lucide-react";

import { ArtifactCard } from "@/components/assistant-ui/elements/artifact-card";
import {
  ACCOUNT,
  ARTIFACT_TITLE,
  ASSISTANT_MESSAGE,
  DECK,
  SIDEBAR_CHATS,
  SPEND,
  STEPS,
  USER_MESSAGE,
} from "@/components/relay/mock-data";
import { RelayLogo } from "@/components/relay-logo";

/**
 * The state before the redesign: the legacy classes from globals.css, the flat artifact panel, and
 * the same mock content. Nothing here is meant to be reused past the comparison screenshot.
 */
export function BeforePreview() {
  const titleSlide = DECK[0];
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
          {SIDEBAR_CHATS.map((chat) => (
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
                    <div className="user-message">{USER_MESSAGE}</div>
                    <div className="assistant-message">
                      <p>{ASSISTANT_MESSAGE}</p>
                      <div className="agent-steps">
                        {STEPS.map((step) => (
                          <div className="agent-step" key={step.id}>
                            <ChevronRightIcon size={14} />
                            {step.text}
                          </div>
                        ))}
                      </div>
                      <div className="artifact-card-button">
                        <ArtifactCard meta="Click to open preview" title={ARTIFACT_TITLE} />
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
                        <button aria-label="Send message" className="send-button ml-auto" type="button">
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
              <span>Slides</span>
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
              <div className="rs-before-slide">
                <h3>{titleSlide.title}</h3>
                <p>{titleSlide.subtitle}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
