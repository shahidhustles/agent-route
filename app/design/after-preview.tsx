import type { ReactNode } from "react";

import { ArtifactPreviewCard, type ArtifactThumb } from "@/components/relay/artifact-preview-card";
import { ArtifactWindow } from "@/components/relay/artifact-window";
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
} from "@/components/relay/mock-data";
import type { PreviewPage } from "@/lib/preview-page";

type PageArtifact = {
  window: ReactNode;
  card: { title: string; meta: string; thumb: ArtifactThumb };
};

const model = RUN_META.model;

function artifactFor(page: PreviewPage): PageArtifact {
  if (page === "docx") {
    return {
      window: (
        <ArtifactWindow
          files={DOC_FILES}
          meta={DOC.fileMeta}
          source={DOC_SOURCE}
          stage="paper"
          status={{
            left: `Document · ${model}`,
            center: "Page 1 of 6",
            right: ["Fit · 100%", "$0.002"],
            live: true,
          }}
          title={DOC.title}
          typeLabel="DOCX"
        >
          <DocumentViewer />
        </ArtifactWindow>
      ),
      card: {
        title: DOC.title,
        meta: DOC.fileMeta.join(" · "),
        thumb: { kind: "document" },
      },
    };
  }

  if (page === "sheet") {
    return {
      window: (
        <ArtifactWindow
          files={SHEET_FILES}
          meta={SHEET.fileMeta}
          source={SHEET_SOURCE}
          stage="paper"
          status={{
            left: `Spreadsheet · ${model}`,
            center: "Sheet 1 of 3",
            right: ["Fit · 100%", "$0.004"],
            live: true,
          }}
          title={SHEET.title}
          typeLabel="XLSX"
        >
          <SheetViewer />
        </ArtifactWindow>
      ),
      card: {
        title: SHEET.title,
        meta: SHEET.fileMeta.join(" · "),
        thumb: { kind: "sheet" },
      },
    };
  }

  if (page === "code") {
    return {
      window: (
        <ArtifactWindow
          files={CODE_FILES}
          meta={CODE.fileMeta}
          source={CODE_SOURCE}
          stage="dark"
          status={{
            left: `Code · ${model}`,
            center: "Python · 84 lines",
            right: ["UTF-8", "$0.003"],
            live: true,
          }}
          title={CODE.file}
          typeLabel="PY"
        >
          <CodeViewer />
        </ArtifactWindow>
      ),
      card: {
        title: CODE.file,
        meta: CODE.fileMeta.join(" · "),
        thumb: { kind: "code" },
      },
    };
  }

  if (page === "map") {
    return {
      window: (
        <ArtifactWindow
          files={MAP_FILES}
          meta={MAP.fileMeta}
          source={MAP_SOURCE}
          stage="dark"
          status={{
            left: `Map · ${model}`,
            center: "6 sites",
            right: ["Zoom 11", "$0.004"],
            live: true,
          }}
          title={MAP.title}
          typeLabel="HTML"
        >
          <MapViewer />
        </ArtifactWindow>
      ),
      card: {
        title: MAP.title,
        meta: MAP.fileMeta.join(" · "),
        thumb: { kind: "map" },
      },
    };
  }

  if (page === "diagram") {
    return {
      window: (
        <ArtifactWindow
          files={DIAGRAM_FILES}
          meta={DIAGRAM.fileMeta}
          source={DIAGRAM_SOURCE}
          stage="dark"
          status={{
            left: `Diagram · ${model}`,
            center: "12 nodes",
            right: ["SVG", "$0.002"],
            live: true,
          }}
          title={DIAGRAM.title}
          typeLabel="HTML"
        >
          <DiagramViewer />
        </ArtifactWindow>
      ),
      card: {
        title: DIAGRAM.title,
        meta: DIAGRAM.fileMeta.join(" · "),
        thumb: { kind: "diagram" },
      },
    };
  }

  if (page === "scene") {
    return {
      window: (
        <ArtifactWindow
          files={SCENE_FILES}
          meta={SCENE.fileMeta}
          source={SCENE_SOURCE}
          stage="dark"
          status={{
            left: `3D scene · ${model}`,
            center: "1 scene",
            right: ["WebGL", "$0.005"],
            live: true,
          }}
          title={SCENE.title}
          typeLabel="HTML"
        >
          <SceneViewer />
        </ArtifactWindow>
      ),
      card: {
        title: SCENE.title,
        meta: SCENE.fileMeta.join(" · "),
        thumb: { kind: "scene" },
      },
    };
  }

  return {
    window: (
      <ArtifactWindow
        files={DECK_FILES}
        meta={FILE_META_PARTS}
        source={DECK_SOURCE}
        stage="dark"
        status={{
          left: `${RUN_META.agent} · ${model}`,
          center: `Page 1 of ${SLIDE_COUNT}`,
          right: ["Fit · 100%", RUN_META.cost],
          live: true,
        }}
        title={ARTIFACT_TITLE}
        typeLabel="Slides"
      >
        <SlideViewer />
      </ArtifactWindow>
    ),
    card: {
      title: ARTIFACT_TITLE,
      meta: FILE_META,
      thumb: { kind: "slide", artwork: DECK[0].artwork, number: "01" },
    },
  };
}

/**
 * The redesigned pages: one shell, one chat, and the artifact window. Each page asks for the
 * artifact it shows, so the chat, the sidebar, and the window all agree.
 */
export function AfterPreview({ page }: { page: PreviewPage }) {
  const artifact = artifactFor(page);
  const conversation = CONVERSATIONS[page];

  return (
    <StudioShell
      sidebar={<StudioSidebar activeChatId={ACTIVE_CHAT[page]} chats={SIDEBAR_CHATS[page]} />}
    >
      <StudioThread artifact={artifact.window} composer={<StudioComposer />}>
        <StudioUserMessage text={conversation.user} />
        <StudioAssistantMessage
          followUps={FOLLOW_UPS[page]}
          steps={conversation.steps}
          text={conversation.assistant}
        >
          <ArtifactPreviewCard
            meta={artifact.card.meta}
            thumb={artifact.card.thumb}
            title={artifact.card.title}
          />
        </StudioAssistantMessage>
      </StudioThread>
    </StudioShell>
  );
}
