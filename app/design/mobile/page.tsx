import { previewEnabled } from "@/lib/preview-page";
import { notFound } from "next/navigation";
import { MobileSheet, MobileSheetBefore } from "@/components/relay/mobile-sheet";

// Rendered per request: the variant and the state come from the query string.
export const dynamic = "force-dynamic";

type MobileSearchParams = Promise<{ variant?: string }>;

/**
 * The mobile artifact sheet at 390x844. `?variant=before` is the plain white dialog the old app
 * opened; the default is the paper sheet.
 */
export default async function DesignMobilePage({
  searchParams,
}: {
  searchParams: MobileSearchParams;
}) {
  if (!previewEnabled()) notFound();
  const { variant = "after" } = await searchParams;
  return variant === "before" ? <MobileSheetBefore /> : <MobileSheet />;
}
