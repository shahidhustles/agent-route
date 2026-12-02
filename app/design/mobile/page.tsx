import { MobileSheet, MobileSheetBefore } from "@/components/relay/mobile-sheet";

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
  const { variant = "after" } = await searchParams;
  return variant === "before" ? <MobileSheetBefore /> : <MobileSheet />;
}
