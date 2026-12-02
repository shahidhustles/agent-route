import type { ReactNode } from "react";
import { PencilIcon } from "lucide-react";

export type StudioThreadProps = {
  /** The message list. Pages compose it from the message components and the artifact card. */
  children: ReactNode;
  /** The composer, pinned to the bottom of the chat column. */
  composer?: ReactNode;
  /** The artifact window, a sibling of the chat inside the main column. */
  artifact?: ReactNode;
  section?: string;
};

/** The main column: a 64px header, the chat, and the artifact window beside it. */
export function StudioThread({
  children,
  composer,
  artifact,
  section = "Chat",
}: StudioThreadProps) {
  return (
    <>
      <header className="rs-header">
        <span className="rs-header-brand">Relay</span>
        <span className="rs-header-section">{section}</span>
        <button aria-label="New chat" className="rs-action rs-header-action" type="button">
          <PencilIcon size={15} strokeWidth={1.6} />
        </button>
      </header>
      <div className="rs-body">
        <section aria-label="Conversation" className="rs-thread">
          <div className="rs-chat-col">
            <div className="rs-messages">{children}</div>
            {composer}
          </div>
        </section>
        {artifact}
      </div>
    </>
  );
}
