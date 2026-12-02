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
