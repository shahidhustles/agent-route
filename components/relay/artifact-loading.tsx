/**
 * The window while the preview is still being prepared: a ghost of the artifact, a centred label, a
 * thin clay line, and the counter. It sits on whatever stage the page uses, so it reads as the same
 * window that is about to fill in.
 */
export function ArtifactLoadingStage({
  counter,
  ghost = "slide",
  label = "Preparing preview",
  progress = 0.38,
}: {
  counter: string;
  ghost?: "slide" | "page";
  /** The stage names the wait: writing, converting, or something the caller knows better. */
  label?: string;
  progress?: number;
}) {
  const percent = Math.round(Math.min(Math.max(progress, 0), 1) * 100);

  return (
    <div className="rs-loading" data-ghost={ghost}>
      <div aria-hidden="true" className="rs-loading-ghost">
        <span className="rs-loading-ghost-rule" />
        <span className="rs-loading-ghost-title" />
        <span className="rs-loading-ghost-line" />
        <span className="rs-loading-ghost-line rs-loading-ghost-line-short" />
        <span className="rs-loading-ghost-block" />
      </div>

      <div className="rs-loading-info">
        <span className="rs-loading-label">{label}</span>
        <span aria-hidden="true" className="rs-loading-bar">
          <span style={{ width: `${percent}%` }} />
        </span>
        <span className="rs-loading-count">{counter}</span>
      </div>
    </div>
  );
}
