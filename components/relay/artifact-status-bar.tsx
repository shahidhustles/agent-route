export type ArtifactStatus = {
  /** e.g. `Code · GLM 5.3 Flash`. */
  left: string;
  /** e.g. `Python · 84 lines`. */
  center: string;
  /** The right side, e.g. `["UTF-8", "$0.003"]`. */
  right: readonly string[];
  /** The sage dot: live, saved, or nothing. */
  live?: boolean;
};

/** The 28px strip at the bottom of the window: what made this, where you are, and what it cost. */
export function ArtifactStatusBar({ status }: { status: ArtifactStatus }) {
  return (
    <div className="rs-statusbar">
      <span className="rs-status-left">
        {status.live ? <span aria-hidden="true" className="rs-status-dot" /> : null}
        {status.left}
      </span>
      <span className="rs-status-center">{status.center}</span>
      <span className="rs-status-right">
        {status.right.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </span>
    </div>
  );
}
