"use client";

import { useState } from "react";

import { ArtifactBody } from "@/components/artifact-view";
import { ArtifactFailureStage } from "@/components/relay/artifact-failure";
import { ArtifactLoadingStage } from "@/components/relay/artifact-loading";
import type { ArtifactTab } from "@/components/relay/artifact-tabs";
import { ArtifactWindow } from "@/components/relay/artifact-window";
import { AGENT_LABEL, MODEL_NAME, money } from "@/lib/api";
import type { ArtifactSelection } from "@/lib/chat-meta";
import {
  LIVE_PAGE,
  STAGE,
  TYPE_LABEL,
  artifactCount,
  artifactFiles,
  artifactMeta,
  artifactSource,
  isFailed,
  isRunning,
} from "@/lib/live-artifact";

/**
 * The live artifact window: the same frame the design preview uses, with the run's real renderer
 * on the stage and the run's real files in the tabs.
 */
export function LiveArtifactPanel({
  selection,
  onClose,
}: {
  selection: ArtifactSelection;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<ArtifactTab>("preview");
  const [attempt, setAttempt] = useState(0);
  const { artifact } = selection;
  const page = LIVE_PAGE[artifact.agent];
  const running = isRunning(selection.status);
  const failed = isFailed(selection.status);
  const model = selection.model ? (MODEL_NAME[selection.model] ?? selection.model) : "Router";
  const count = artifactCount(artifact);
  const cost = selection.cost ? money(selection.cost) : null;

  return (
    <ArtifactWindow
      files={artifactFiles(artifact)}
      meta={artifactMeta(artifact)}
      onClose={onClose}
      onTabChange={setTab}
      source={artifactSource(artifact)}
      stage={STAGE[page]}
      status={{
        left: `${AGENT_LABEL[artifact.agent]} · ${model}`,
        center: count,
        right: [cost ?? "No cost", selection.wall ? `${selection.wall.toFixed(1)} s` : "—"],
        live: !failed,
      }}
      tab={tab}
      title={selection.title}
      typeLabel={TYPE_LABEL[page]}
      version={failed ? "v1 · failed" : running ? "v1 · saving" : "v1 · saved"}
    >
      {failed ? (
        <ArtifactFailureStage
          detail={selection.detail || "The run did not finish, so there is no preview."}
          onRaw={() => setTab("source")}
          onRetry={() => {
            setTab("preview");
            setAttempt((n) => n + 1);
          }}
        />
      ) : running ? (
        <ArtifactLoadingStage
          counter={`${AGENT_LABEL[artifact.agent]} · ${count}`}
          ghost={page === "docx" || page === "sheet" ? "page" : "slide"}
          label="Writing the artifact"
        />
      ) : (
        <div className="rs-live-body" key={attempt}>
          <ArtifactBody
            artifact={artifact}
            docxHref={selection.docxHref}
            runId={selection.runId}
          />
        </div>
      )}
    </ArtifactWindow>
  );
}
