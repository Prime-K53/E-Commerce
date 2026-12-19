const MAX_BYTES = 50 * 1024 * 1024;

const ARTWORK_EXT = new Set(["pdf", "png", "jpg", "jpeg", "ai", "psd", "webp", "doc", "docx"]);
const PRODUCT_EXT = new Set(["png", "jpg", "jpeg", "webp"]);
const CUSTOMER_EXT = new Set(["pdf", "png", "jpg", "jpeg", "doc", "docx"]);

function startsWith(buffer: Buffer, bytes: number[]): boolean {
  return bytes.every((byte, index) => (buffer[index] ?? 0) === byte);
}

function looksLikeRasterImage(buffer: Buffer): boolean {
  return (
    startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) || // PNG
    startsWith(buffer, [0xff, 0xd8, 0xff]) || // JPEG
    (buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP")
  );
}

/**
 * Validates the file signature, not just the extension. AI files are accepted
 * as proprietary binaries but never served inline; artwork is forced to download.
 */
export async function assertAllowedFile(
  file: File,
  folder: "artwork" | "products" | "customer"
): Promise<void> {
  if (!file || file.size === 0) throw new Error("Choose a file first.");
  if (file.size > MAX_BYTES) throw new Error("File is too large (max 50MB).");

  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  const allowed = folder === "products" ? PRODUCT_EXT : folder === "customer" ? CUSTOMER_EXT : ARTWORK_EXT;
  if (!allowed.has(ext)) {
    throw new Error(
      folder === "products"
        ? "Product images must be PNG, JPG or WebP."
        : folder === "customer"
          ? "Allowed file types: PDF, PNG, JPG, DOC, DOCX."
          : "Allowed file types: PDF, PNG, JPG, AI, PSD, WebP."
    );
  }

  const head = Buffer.from(await file.slice(0, 1024 * 1024).arrayBuffer());

  if (ext === "pdf") {
    if (!startsWith(head, [0x25, 0x50, 0x44, 0x46])) throw new Error("That PDF is not valid.");
    return;
  }

  if (ext === "docx" || ext === "doc") {
    if (ext === "docx" && !startsWith(head, [0x50, 0x4b, 0x03, 0x04])) {
      throw new Error("That DOCX file is not valid.");
    }
    return;
  }

  if (ext === "psd") {
    if (!startsWith(head, [0x38, 0x42, 0x50, 0x53])) throw new Error("That PSD file is not valid.");
    return;
  }

  if (ext === "ai") {
    // Native AI is proprietary; reject obvious HTML/XML payloads.
    if (head.subarray(0, 5).toString("latin1").toLowerCase().startsWith("<")) {
      throw new Error("That file looks like a web page, not a design file.");
    }
    return;
  }

  if (ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp") {
    if (!looksLikeRasterImage(head)) throw new Error("That image file is not valid.");
  }
}