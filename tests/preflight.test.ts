import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { inspectArtwork } from "@/lib/preflight";

describe("preflight", () => {
  it("warns about low effective image resolution", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "preflight-"));
    const file = path.join(dir, "small.png");
    await sharp({ create: { width: 100, height: 100, channels: 3, background: "#ffffff" } })
      .png()
      .toFile(file);

    const warnings = await inspectArtwork(file, 90, 50);
    expect(warnings.some((warning) => warning.includes("Low effective resolution"))).toBe(true);

    await rm(dir, { recursive: true, force: true });
  });

  it("checks PDF page count and page size", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "preflight-"));
    const mmToPt = (mm: number) => (mm * 72) / 25.4;

    const onePage = await PDFDocument.create();
    onePage.addPage([mmToPt(90), mmToPt(50)]);
    const singlePath = path.join(dir, "single.pdf");
    await writeFile(singlePath, await onePage.save());
    expect(await inspectArtwork(singlePath, 90, 50)).toEqual([]);

    const twoPages = await PDFDocument.create();
    twoPages.addPage([mmToPt(90), mmToPt(50)]);
    twoPages.addPage([mmToPt(90), mmToPt(50)]);
    const multiPath = path.join(dir, "multi.pdf");
    await writeFile(multiPath, await twoPages.save());
    expect((await inspectArtwork(multiPath, 90, 50)).some((w) => w.includes("pages"))).toBe(true);

    await rm(dir, { recursive: true, force: true });
  });
});