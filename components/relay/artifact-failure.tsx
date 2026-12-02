import { AlertTriangleIcon, ArrowRightIcon } from "lucide-react";

/**
 * The window when a preview cannot be built: what failed, why, and the two ways out. The same stage
 * serves the design preview and a live run that failed its contract.
 */
export function ArtifactFailureStage({
  detail = "The preview could not be rendered.",
  onRetry,
  onRaw,
}: {
  detail?: string;
  onRetry?: () => void;
  onRaw?: () => void;
}) {
  return (
    <div className="rs-failure" role="alert">
      <span aria-hidden="true" className="rs-failure-mark">
        <AlertTriangleIcon size={17} strokeWidth={1.9} />
      </span>
      <p className="rs-failure-title">Preview failed</p>
      <p className="rs-failure-detail">{detail}</p>
      <div className="rs-failure-actions">
        <button className="rs-failure-primary" onClick={onRetry} type="button">
          Try again
        </button>
        <button className="rs-failure-link" onClick={onRaw} type="button">
          Raw output
          <ArrowRightIcon size={12} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
