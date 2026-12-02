import type { ReactNode } from "react";

export type StudioShellProps = {
  sidebar: ReactNode;
  /** The main column: the thread header, the chat, and the artifact window. */
  children: ReactNode;
};

/** The warm studio shell. The token scope lives on this element, so nothing outside it changes. */
export function StudioShell({ sidebar, children }: StudioShellProps) {
  return (
    <div className="relay-studio rs-shell">
      {sidebar}
      <main className="rs-main">{children}</main>
    </div>
  );
}
