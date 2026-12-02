"use client";

import { useState, type ReactNode } from "react";

import { ArtifactDocumentBar } from "@/components/relay/artifact-document-bar";
import { ArtifactStatusBar, type ArtifactStatus } from "@/components/relay/artifact-status-bar";
import { ArtifactTabs, type ArtifactTab } from "@/components/relay/artifact-tabs";
import { DECK_FILES, DECK_SOURCE } from "@/components/relay/mock-data";

export type ArtifactWindowProps = {
  typeLabel: string;
  title: string;
  meta: readonly string[];
  status: ArtifactStatus;
  version?: string;
  /** The stage for the Preview tab. The window frame owns the chrome around it. */
  children: ReactNode;
};

/** The artifact window: a paper document bar and tabs, then the dark stage the artifact lives on. */
export function ArtifactWindow({
  typeLabel,
  title,
  meta,
  status,
  version = "v1 · saved",
  children,
}: ArtifactWindowProps) {
  const [tab, setTab] = useState<ArtifactTab>("preview");

  return (
    <section aria-label={`${title} artifact`} className="rs-artifact">
      <ArtifactDocumentBar meta={meta} title={title} typeLabel={typeLabel} />
      <ArtifactTabs onChange={setTab} value={tab} version={version} />
      <div className="rs-artifact-stage">
        {tab === "preview" ? (
          children
        ) : tab === "source" ? (
          <pre className="rs-source">{DECK_SOURCE}</pre>
        ) : (
          <ul className="rs-files">
            {DECK_FILES.map((file) => (
              <li key={file.name}>
                <span>{file.name}</span>
                <span className="rs-files-meta">{file.meta}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ArtifactStatusBar status={status} />
    </section>
  );
}
