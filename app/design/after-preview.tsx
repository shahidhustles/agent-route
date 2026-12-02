import type { ReactNode } from "react";

import { ArtifactFailureStage } from "@/components/relay/artifact-failure";
import { ArtifactLoadingStage } from "@/components/relay/artifact-loading";
import { ArtifactPreviewCard, type ArtifactThumb } from "@/components/relay/artifact-preview-card";
import { ArtifactWindow, type ArtifactStage } from "@/components/relay/artifact-window";
import type { ArtifactStatus } from "@/components/relay/artifact-status-bar";
import { CodeViewer } from "@/components/relay/code-viewer";
import { DiagramViewer } from "@/components/relay/diagram-viewer";
import { DocumentViewer } from "@/components/relay/document-viewer";
import { MapViewer } from "@/components/relay/map-viewer";
import { SceneViewer } from "@/components/relay/scene-viewer";
import { SheetViewer } from "@/components/relay/sheet-viewer";
import { SlideViewer } from "@/components/relay/slide-viewer";
import { StudioComposer } from "@/components/relay/studio-composer";
import { StudioAssistantMessage, StudioUserMessage } from "@/components/relay/studio-message";
import { StudioShell } from "@/components/relay/studio-shell";
import { StudioSidebar } from "@/components/relay/studio-sidebar";
import { StudioThread } from "@/components/relay/studio-thread";
import {
  ACTIVE_CHAT,
  ARTIFACT_TITLE,
  CARD_PROGRESS,
  CODE,
  CODE_FILES,
  CODE_SOURCE,
  CONVERSATIONS,
  DECK,
  DECK_FILES,
  DECK_SOURCE,
  DIAGRAM,
  DIAGRAM_FILES,
  DIAGRAM_SOURCE,
  DOC,
  DOC_FILES,
  DOC_SOURCE,
  FILE_META,
  FILE_META_PARTS,
  FOLLOW_UPS,
  LOADING_COPY,
  MAP,
  MAP_FILES,
  MAP_SOURCE,
  RUN_META,
  SCENE,
  SCENE_FILES,
  SCENE_SOURCE,
  SIDEBAR_CHATS,
  SHEET,
  SHEET_FILES,
  SHEET_SOURCE,
  SLIDE_COUNT,
  type StudioFile,
} from "@/components/relay/mock-data";
import type { PreviewPage, PreviewState } from "@/lib/preview-page";

/**
 * Everything one page needs to draw its window, in one place. The window is composed once, so the
 * loading state is the same window with a different body, not a second copy of the chrome.
 */
type PageArtifact = {
  typeLabel: string;
  title: string;
  meta: readonly string[];
  files: readonly StudioFile[];
  source: string;
  stage: ArtifactStage;
  status: ArtifactStatus;
  viewer: ReactNode;
  card: { title: string; meta: string; thumb: ArtifactThumb };
};

const model = RUN_META.model;

/** The detail a failed contract reports: the file the agent owed and did not write. */
const FAILURE_DETAIL = "The contract failed: the agent did not write deck.pptx.";

function artifactFor(page: PreviewPage): PageArtifact {
  if (page === "docx") {
    return {
      typeLabel: "DOCX",
      title: DOC.title,
      meta: DOC.fileMeta,
      files: DOC_FILES,
      source: DOC_SOURCE,
      stage: "paper",
      status: {
        left: `Document · ${model}`,
        center: "Page 1 of 6",
        right: ["Fit · 100%", "$0.002"],
        live: true,
      },
      viewer: <DocumentViewer />,
      card: {
        title: DOC.title,
        meta: DOC.fileMeta.join(" · "),
        thumb: { kind: "document" },
      },
    };
  }

  if (page === "sheet") {
    return {
      typeLabel: "XLSX",
      title: SHEET.title,
      meta: SHEET.fileMeta,
      files: SHEET_FILES,
      source: SHEET_SOURCE,
      stage: "paper",
      status: {
        left: `Spreadsheet · ${model}`,
        center: "Sheet 1 of 3",
        right: ["Fit · 100%", "$0.004"],
        live: true,
      },
      viewer: <SheetViewer />,
      card: {
        title: SHEET.title,
        meta: SHEET.fileMeta.join(" · "),
        thumb: { kind: "sheet" },
      },
    };
  }

  if (page === "code") {
    return {
      typeLabel: "PY",
      title: CODE.file,
      meta: CODE.fileMeta,
      files: CODE_FILES,
      source: CODE_SOURCE,
      stage: "dark",
      status: {
        left: `Code · ${model}`,
        center: "Python · 84 lines",
        right: ["UTF-8", "$0.003"],
        live: true,
      },
      viewer: <CodeViewer />,
      card: {
        title: CODE.file,
        meta: CODE.fileMeta.join(" · "),
        thumb: { kind: "code" },
      },
    };
  }

  if (page === "map") {
    return {
      typeLabel: "MAP",
      title: MAP.title,
      meta: MAP.fileMeta,
      files: MAP_FILES,
      source: MAP_SOURCE,
      stage: "dark",
      status: {
        left: `Map · ${model}`,
        center: "6 sites",
        right: ["Zoom 11", "$0.004"],
        live: true,
      },
      viewer: <MapViewer />,
      card: {
        title: MAP.title,
        meta: MAP.fileMeta.join(" · "),
        thumb: { kind: "map" },
      },
    };
  }

  if (page === "diagram") {
    return {
      typeLabel: "DIAGRAM",
      title: DIAGRAM.title,
      meta: DIAGRAM.fileMeta,
      files: DIAGRAM_FILES,
      source: DIAGRAM_SOURCE,
      stage: "dark",
      status: {
        left: `Diagram · ${model}`,
        center: "12 nodes",
        right: ["SVG", "$0.002"],
        live: true,
      },
      viewer: <DiagramViewer />,
      card: {
        title: DIAGRAM.title,
        meta: DIAGRAM.fileMeta.join(" · "),
        thumb: { kind: "diagram" },
      },
    };
  }

  if (page === "scene") {
    return {
      typeLabel: "3D",
      title: SCENE.title,
      meta: SCENE.fileMeta,
      files: SCENE_FILES,
      source: SCENE_SOURCE,
      stage: "dark",
      status: {
        left: `3D scene · ${model}`,
        center: "1 scene",
        right: ["WebGL", "$0.005"],
        live: true,
      },
      viewer: <SceneViewer />,
      card: {
        title: SCENE.title,
        meta: SCENE.fileMeta.join(" · "),
        thumb: { kind: "scene" },
      },
    };
  }

  return {
    typeLabel: "Slides",
    title: ARTIFACT_TITLE,
    meta: FILE_META_PARTS,
    files: DECK_FILES,
    source: DECK_SOURCE,
    stage: "dark",
    status: {
      left: `${RUN_META.agent} · ${model}`,
      center: `Page 1 of ${SLIDE_COUNT}`,
      right: ["Fit · 100%", RUN_META.cost],
      live: true,
    },
    viewer: <SlideViewer />,
    card: {
      title: ARTIFACT_TITLE,
      meta: FILE_META,
      thumb: { kind: "slide", artwork: DECK[0].artwork, number: "01" },
    },
  };
}

/**
 * The redesigned pages: one shell, one chat, and the artifact window. Each page asks for the
 * artifact it shows, so the chat, the sidebar, and the window all agree. `state` moves the card and
 * the window into their streaming, failed, or loading forms without changing the page.
 */
export function AfterPreview({
  page,
  state = "ready",
}: {
  page: PreviewPage;
  state?: PreviewState;
}) {
  const artifact = artifactFor(page);
  const conversation = CONVERSATIONS[page];
  const progress = CARD_PROGRESS[page];
  const streaming = state === "streaming";
  const failed = state === "failed";
  const loading = state === "loading";
  // A streaming or converting window is still a window: same bar, same tabs, no artifact yet.
  const pending = loading || streaming;
  const cardStatus = failed ? "failed" : streaming ? "streaming" : "ready";

  return (
    <StudioShell
      sidebar={<StudioSidebar activeChatId={ACTIVE_CHAT[page]} chats={SIDEBAR_CHATS[page]} />}
    >
      <StudioThread
        artifact={
          <ArtifactWindow
            files={artifact.files}
            meta={artifact.meta}
            source={artifact.source}
            stage={artifact.stage}
            status={
              failed
                ? {
                    left: `Failed · ${model}`,
                    center: LOADING_COPY[page].counter,
                    right: ["$0.002"],
                  }
                : streaming
                  ? {
                      left: `Writing · ${model}`,
                      center: LOADING_COPY[page].counter,
                      right: ["$0.002"],
                      live: true,
                    }
                  : loading
                    ? {
                        left: `Converting · ${model}`,
                        center: LOADING_COPY[page].counter,
                        right: ["$0.001"],
                        live: true,
                      }
                    : artifact.status
            }
            title={artifact.title}
            typeLabel={artifact.typeLabel}
            version={failed ? "v1 · failed" : pending ? "v1 · saving" : "v1 · saved"}
          >
            {failed ? (
              <ArtifactFailureStage detail={FAILURE_DETAIL} />
            ) : pending ? (
              <ArtifactLoadingStage
                counter={LOADING_COPY[page].counter}
                ghost={LOADING_COPY[page].ghost}
                label={streaming ? "Writing the artifact" : "Preparing preview"}
              />
            ) : (
              artifact.viewer
            )}
          </ArtifactWindow>
        }
        composer={<StudioComposer />}
      >
        <StudioUserMessage text={conversation.user} />
        <StudioAssistantMessage
          followUps={FOLLOW_UPS[page]}
          steps={conversation.steps}
          text={conversation.assistant}
        >
          <ArtifactPreviewCard
            meta={artifact.card.meta}
            progress={progress.progress}
            progressLabel={progress.label}
            status={cardStatus}
            thumb={artifact.card.thumb}
            title={artifact.card.title}
          />
        </StudioAssistantMessage>
      </StudioThread>
    </StudioShell>
  );
}
