import { BeforePreview } from "@/components/relay/before-preview";

import { AfterPreview } from "./after-preview";
import { isPreviewPage } from "@/lib/preview-page";

type DesignSearchParams = Promise<{ page?: string; variant?: string }>;

/**
 * The no-auth design preview. `?variant=before|after` picks the current or the new shell, and
 * `?page=slides|docx|sheet` picks the stage. Page 1 builds the slide window; page 2 adds the
 * document and spreadsheet stages. Anything unknown falls back to slides.
 */
export default async function DesignPage({
  searchParams,
}: {
  searchParams: DesignSearchParams;
}) {
  const { page, variant = "after" } = await searchParams;
  const stage = isPreviewPage(page) ? page : "slides";
  return variant === "before" ? (
    <BeforePreview page={stage} />
  ) : (
    <AfterPreview page={stage} />
  );
}
