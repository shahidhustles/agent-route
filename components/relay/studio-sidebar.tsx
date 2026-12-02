import { ArchiveIcon, PencilIcon } from "lucide-react";

import { ACCOUNT, SIDEBAR_CHATS, SPEND, type StudioChat } from "@/components/relay/mock-data";

/** The small mark: one ink tile, one clay node, one quiet arc. */
function RelayMark() {
  return (
    <svg aria-hidden="true" className="rs-mark" viewBox="0 0 22 22">
      <rect fill="var(--studio-ink)" height="22" rx="6" width="22" />
      <path
        d="M11 3.5a7.5 7.5 0 0 1 0 15"
        fill="none"
        stroke="var(--studio-paper)"
        strokeOpacity="0.45"
        strokeWidth="1.4"
      />
      <circle cx="11" cy="11" fill="var(--studio-clay)" r="3.1" />
    </svg>
  );
}

export type StudioSidebarProps = {
  chats?: readonly StudioChat[];
  /** The chat that is open in the main column. */
  activeChatId?: string;
  spend?: { used: string; cap: string; ratio: number };
  account?: { name: string; email: string };
};

export function StudioSidebar({
  chats = SIDEBAR_CHATS,
  activeChatId = "water",
  spend = SPEND,
  account = ACCOUNT,
}: StudioSidebarProps) {
  return (
    <aside aria-label="Navigation" className="rs-sidebar">
      <div className="rs-brand">
        <RelayMark />
        <span>Relay</span>
      </div>

      <button className="rs-new-chat" type="button">
        <PencilIcon size={15} strokeWidth={1.6} />
        New chat
      </button>

      <nav className="rs-nav">
        <button className="rs-nav-item" type="button">
          <ArchiveIcon size={15} strokeWidth={1.6} />
          Recorded artifacts
        </button>
      </nav>

      <div className="rs-sidebar-chats">
        <p className="rs-label">Chats</p>
        <div className="rs-chat-list">
          {chats.map((chat) => (
            <button
              aria-current={chat.id === activeChatId ? "true" : undefined}
              className="rs-chat-row"
              data-active={chat.id === activeChatId}
              key={chat.id}
              type="button"
            >
              <span>{chat.title}</span>
              <time>{chat.time}</time>
            </button>
          ))}
        </div>
      </div>

      <div className="rs-spend">
        <div className="rs-spend-head">
          <span className="rs-label rs-label-flush">Spend</span>
          <span className="rs-spend-value">
            {spend.used} of {spend.cap}
          </span>
        </div>
        <div aria-hidden="true" className="rs-spend-track">
          <span className="rs-spend-fill" style={{ width: `${spend.ratio * 100}%` }} />
        </div>
      </div>

      <div className="rs-account">
        <span aria-hidden="true" className="rs-avatar">
          {account.name.slice(0, 1)}
        </span>
        <span className="rs-account-text">
          <span className="rs-account-name">{account.name}</span>
          <span className="rs-account-mail">{account.email}</span>
        </span>
      </div>
    </aside>
  );
}
