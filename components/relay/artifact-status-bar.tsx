export type ArtifactStatus = {
  agent: string;
  model: string;
  /** e.g. `Page 1 of 8`. */
  page: string;
  zoom: string;
  cost: string;
  /** The sage dot: live, saved, or nothing. */
  live?: boolean;
};

/** The 28px strip at the bottom of the window: what made this, where you are, and what it cost. */
export function ArtifactStatusBar({ status }: { status: ArtifactStatus }) {
  return (
    <div className="rs-statusbar">
      <span className="rs-status-left">
        {status.live ? <span aria-hidden="true" className="rs-status-dot" /> : null}
        {status.agent} · {status.model}
      </span>
      <span className="rs-status-center">{status.page}</span>
      <span className="rs-status-right">
        <span>{status.zoom}</span>
        <span>{status.cost}</span>
      </span>
    </div>
  );
}
