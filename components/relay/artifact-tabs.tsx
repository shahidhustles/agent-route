export const ARTIFACT_TABS = [
  ["preview", "Preview"],
  ["source", "Source"],
  ["files", "Files"],
] as const;

export type ArtifactTab = (typeof ARTIFACT_TABS)[number][0];

/** The 38px tab row. Quiet labels, one clay underline, and the saved state on the right. */
export function ArtifactTabs({
  value,
  onChange,
  version,
}: {
  value: ArtifactTab;
  onChange: (tab: ArtifactTab) => void;
  version: string;
}) {
  return (
    <div className="rs-tabbar">
      <div aria-label="Artifact view" className="rs-tabs" role="tablist">
        {ARTIFACT_TABS.map(([id, label]) => (
          <button
            aria-selected={value === id}
            className="rs-tab"
            key={id}
            onClick={() => onChange(id)}
            role="tab"
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
      <span className="rs-version">
        <span aria-hidden="true" className="rs-version-dot" />
        {version}
      </span>
    </div>
  );
}
