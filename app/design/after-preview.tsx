import type { ReactNode } from "react";

import { ArtifactPreviewCard, type ArtifactThumb } from "@/components/relay/artifact-preview-card";
import { ArtifactWindow } from "@/components/relay/artifact-window";
import { DocumentViewer } from "@/components/relay/document-viewer";
import { SheetViewer } from "@/components/relay/sheet-viewer";
import { SlideViewer } from "@/components/relay/slide-viewer";
import { StudioComposer } from "@/components/relay/studio-composer";
import { StudioAssistantMessage, StudioUserMessage } from "@/components/relay/studio-message";
import { StudioShell } from "@/components/relay/studio-shell";
import { StudioSidebar } from "@/components/relay/studio-sidebar";
import { StudioThread } from "@/components/relay/studio-thread";
import {
  ARTIFACT_TITLE,
  ASSISTANT_MESSAGE,
  DECK,
  DECK_FILES,
  DECK_SOURCE,
  DOC,
  DOC_FILES,
  DOC_SOURCE,
  FILE_META,
  FILE_META_PARTS,
  RUN_META,
  SHEET,
  SHEET_FILES,
  SHEET_SOURCE,
  SLIDE_COUNT,
  SLIDE_FOLLOW_UPS,
  USER_MESSAGE,
} from "@/components/relay/mock-data";

import type { PreviewPage } from "./preview-page";

type PageArtifact = {
  window: ReactNode;
  card: { title: string; meta: string; thumb: ArtifactThumb };
  followUps?: readonly string[];
};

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
            agent: "Document",
            model: RUN_META.model,
            page: "Page 1 of 6",
            zoom: "Fit · 100%",
            cost: "$0.002",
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
            agent: "Spreadsheet",
            model: RUN_META.model,
            page: "Sheet 1 of 3",
            zoom: "Fit · 100%",
            cost: "$0.004",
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

  return {
    window: (
      <ArtifactWindow
        files={DECK_FILES}
        meta={FILE_META_PARTS}
        source={DECK_SOURCE}
        stage="dark"
        status={{
          agent: RUN_META.agent,
          model: RUN_META.model,
          page: `Page 1 of ${SLIDE_COUNT}`,
          zoom: "Fit · 100%",
          cost: RUN_META.cost,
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
    followUps: SLIDE_FOLLOW_UPS,
  };
}

/**
 * The redesigned pages: one shell, one chat, and the artifact window. Only the stage changes, and
 * only the artifact card follows it.
 */
export function AfterPreview({ page }: { page: PreviewPage }) {
  const artifact = artifactFor(page);

  return (
    <StudioShell sidebar={<StudioSidebar />}>
      <StudioThread artifact={artifact.window} composer={<StudioComposer />}>
        <StudioUserMessage text={USER_MESSAGE} />
        <StudioAssistantMessage followUps={artifact.followUps} text={ASSISTANT_MESSAGE}>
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
