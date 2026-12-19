const ARTWORK_PATH =
  /^\/uploads\/artwork\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|png|jpe?g|ai|psd|webp)$/i;

const DATA_IMAGE =
  /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export function isSafeArtworkPath(value: string): boolean {
  return ARTWORK_PATH.test(value);
}

export function isSafeDesignPreview(value: string): boolean {
  return DATA_IMAGE.test(value) || isSafeArtworkPath(value);
}

export function assertSafeArtworkPath(value: string): void {
  if (!isSafeArtworkPath(value)) throw new Error("Invalid artwork file reference.");
}

export function assertSafeDesignPreview(value: string): void {
  if (!isSafeDesignPreview(value)) throw new Error("Invalid design preview reference.");
}

/** Defence in depth for rendering: returns null for anything not allowlisted. */
export function safeFileUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (isSafeArtworkPath(value) || DATA_IMAGE.test(value)) return value;
  return null;
}

/** Authenticated download route for private artwork (never a public URL). */
export function artworkAccessUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!isSafeArtworkPath(value)) return null;
  return `/api/files/artwork?path=${encodeURIComponent(value)}`;
}