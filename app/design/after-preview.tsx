import { ArtifactPreviewCard } from "@/components/relay/artifact-preview-card";
import { ArtifactWindow } from "@/components/relay/artifact-window";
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
  FILE_META,
  FILE_META_PARTS,
  RUN_META,
  SLIDE_COUNT,
  USER_MESSAGE,
} from "@/components/relay/mock-data";

/**
 * The redesigned page 1: warm studio shell, quiet chat, a rich artifact card, and the dark
 * slide window. Only the slides stage exists so far; the document stage arrives with page 2.
 */
export function AfterPreview() {
  return (
    <StudioShell sidebar={<StudioSidebar />}>
      <StudioThread
        artifact={
          <ArtifactWindow
            meta={FILE_META_PARTS}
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
        }
        composer={<StudioComposer />}
      >
        <StudioUserMessage text={USER_MESSAGE} />
        <StudioAssistantMessage text={ASSISTANT_MESSAGE}>
          <ArtifactPreviewCard
            artwork={DECK[0].artwork}
            meta={FILE_META}
            number="01"
            title={ARTIFACT_TITLE}
          />
        </StudioAssistantMessage>
      </StudioThread>
    </StudioShell>
  );
}
