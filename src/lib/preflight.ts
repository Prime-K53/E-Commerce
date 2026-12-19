import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";

export async function inspectArtwork(
  filePath: string,
  canvasWidthMm: number | null,
  canvasHeightMm: number | null
): Promise<string[]> {
  const warnings: string[] = [];
  const ext = path.extname(filePath).toLowerCase();

  try {
    if ([".png", ".jpg", ".jpeg", ".webp"].includes(ext)) {
      const meta = await sharp(filePath).metadata();
      if (!meta.width || !meta.height) {
        warnings.push("Could not read the image dimensions.");
      } else if (canvasWidthMm && canvasHeightMm) {
        const shortSideMm = Math.min(canvasWidthMm, canvasHeightMm);
        const shortSidePx = Math.min(meta.width, meta.height);
        const dpi = Math.round((shortSidePx * 25.4) / shortSideMm);
        if (dpi < 150) {
          warnings.push(
            `Low effective resolution: about ${dpi} DPI at the ${shortSideMm} mm short edge. Aim for 300 DPI.`
          );
        }
      }
    } else if (ext === ".pdf") {
      const bytes = await readFile(filePath);
      const doc = await PDFDocument.load(bytes, { updateMetadata: false });
      if (doc.getPageCount() !== 1) {
        warnings.push(`PDF contains ${doc.getPageCount()} pages; confirm this is intended.`);
      }
      if (canvasWidthMm && canvasHeightMm && doc.getPageCount() > 0) {
        const size = doc.getPage(0).getSize();
        const mmW = (size.width * 25.4) / 72;
        const mmH = (size.height * 25.4) / 72;
        const tolerance = 6;
        if (Math.abs(mmW - canvasWidthMm) > tolerance || Math.abs(mmH - canvasHeightMm) > tolerance) {
          warnings.push(
            `PDF page is ${mmW.toFixed(0)}×${mmH.toFixed(0)} mm; the product canvas is ${canvasWidthMm}×${canvasHeightMm} mm.`
          );
        }
      }
    } else if (ext === ".ai" || ext === ".psd") {
      warnings.push(
        "Vector/design file: open it in the original app and export a print-ready PDF or high-resolution PNG before production."
      );
    }
  } catch {
    warnings.push("Could not fully inspect this file; staff should review it before printing.");
  }

  return warnings;
}