/**
 * The design previews are demos: they render mock artifacts and must not be public. They are on in
 * development, and in production only when DESIGN_PREVIEW=1 is set for a review deployment.
 */
export const previewEnabled = () =>
  process.env.NODE_ENV !== "production" || process.env.DESIGN_PREVIEW === "1";

export const PREVIEW_PAGES = [
  "slides",
  "docx",
  "sheet",
  "code",
  "map",
  "diagram",
  "scene",
] as const;

export type PreviewPage = (typeof PREVIEW_PAGES)[number];

export const isPreviewPage = (value: string | undefined): value is PreviewPage =>
  PREVIEW_PAGES.some((page) => page === value);

/**
 * The artifact lifecycle the preview can show. `ready` is the resting state; `streaming` and
 * `failed` drive the in-chat card, and `loading` drives the artifact window while the preview is
 * still being prepared.
 */
export const PREVIEW_STATES = ["ready", "streaming", "failed", "loading"] as const;

export type PreviewState = (typeof PREVIEW_STATES)[number];

export const isPreviewState = (value: string | undefined): value is PreviewState =>
  PREVIEW_STATES.some((state) => state === value);
