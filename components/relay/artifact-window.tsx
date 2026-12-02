"use client";

import { useState, type ReactNode } from "react";

import { ArtifactDocumentBar } from "@/components/relay/artifact-document-bar";
import { ArtifactStatusBar, type ArtifactStatus } from "@/components/relay/artifact-status-bar";
import { ArtifactTabs, type ArtifactTab } from "@/components/relay/artifact-tabs";
import type { StudioFile } from "@/components/relay/mock-data";

export type ArtifactStage = "dark" | "paper";

export type ArtifactWindowProps = {
  typeLabel: string;
  title: string;
  meta: readonly string[];
  status: ArtifactStatus;
  version?: string;
  /**
   * The stage surface. Visual artifacts get the dark stage; documents and spreadsheets get paper.
   * The window frame owns the surface, and the viewer owns what sits on it.
   */
  stage?: ArtifactStage;
  /** The Source tab body. */
  source?: string;
  /** The Files tab listing. */
  files?: readonly StudioFile[];
  /** The stage for the Preview tab. */
  children: ReactNode;
};

/** The artifact window: a paper document bar and tabs, then the stage the artifact lives on. */
export function ArtifactWindow({
  typeLabel,
  title,
  meta,
  status,
  version = "v1 · saved",
  stage = "dark",
  source,
  files,
  children,
}: ArtifactWindowProps) {
  const [tab, setTab] = useState<ArtifactTab>("preview");

  return (
    <section aria-label={`${title} artifact`} className="rs-artifact">
      <ArtifactDocumentBar meta={meta} title={title} typeLabel={typeLabel} />
      <ArtifactTabs onChange={setTab} value={tab} version={version} />
      <div className="rs-artifact-stage" data-stage={stage}>
        {tab === "preview" ? (
          children
        ) : tab === "source" ? (
          <pre className="rs-source">{source ?? ""}</pre>
        ) : (
          <ul className="rs-files">
            {(files ?? []).map((file) => (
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
