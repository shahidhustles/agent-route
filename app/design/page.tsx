import { BeforePreview } from "@/components/relay/before-preview";

import { AfterPreview } from "./after-preview";

type DesignSearchParams = Promise<{ page?: string; variant?: string }>;

/**
 * The no-auth design preview. `?variant=before|after` picks the current or the new shell, and
 * `?page=slides` picks the stage. Page 1 only builds the slide window, so `page` has one valid
 * value and does not branch yet; page 2 adds the document and spreadsheet stages here.
 */
export default async function DesignPage({
  searchParams,
}: {
  searchParams: DesignSearchParams;
}) {
  const { variant = "after" } = await searchParams;
  return variant === "before" ? <BeforePreview /> : <AfterPreview />;
}
