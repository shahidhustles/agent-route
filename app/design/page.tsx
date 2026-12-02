import { BeforePreview } from "@/components/relay/before-preview";

import { AfterPreview } from "./after-preview";
import { isPreviewPage, isPreviewState, previewEnabled } from "@/lib/preview-page";
import { notFound } from "next/navigation";

// Rendered per request: the variant and the state come from the query string.
export const dynamic = "force-dynamic";

type DesignSearchParams = Promise<{ page?: string; variant?: string; state?: string }>;

/**
 * The no-auth design preview. `?variant=before|after` picks the current or the new shell,
 * `?page=slides|docx|sheet|code|map|diagram|scene` picks the stage, and
 * `?state=ready|streaming|failed|loading` picks the point in the artifact's life. Anything unknown
 * falls back to the ready slides page.
 */
export default async function DesignPage({
  searchParams,
}: {
  searchParams: DesignSearchParams;
}) {
  if (!previewEnabled()) notFound();
  const { page, variant = "after", state } = await searchParams;
  const stage = isPreviewPage(page) ? page : "slides";
  const life = isPreviewState(state) ? state : "ready";
  return variant === "before" ? (
    <BeforePreview page={stage} state={life} />
  ) : (
    <AfterPreview page={stage} state={life} />
  );
}
