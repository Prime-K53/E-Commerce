import { describe, expect, it } from "vitest";
import { isSafeArtworkPath, isSafeDesignPreview, safeFileUrl } from "@/lib/order-files";

const safePath = "/uploads/artwork/00000000-0000-4000-8000-000000000000.pdf";

describe("order file references", () => {
  it("allows generated artwork paths and image data previews", () => {
    expect(isSafeArtworkPath(safePath)).toBe(true);
    expect(isSafeDesignPreview("data:image/png;base64,iVBORw0KGgo=")).toBe(true);
    expect(safeFileUrl(safePath)).toBe(safePath);
  });

  it("rejects other paths and unsafe URLs", () => {
    expect(isSafeArtworkPath("/uploads/products/p.png")).toBe(false);
    expect(isSafeArtworkPath("javascript:alert(1)")).toBe(false);
    expect(isSafeDesignPreview("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(safeFileUrl("javascript:alert(1)")).toBeNull();
    expect(safeFileUrl("https://evil.example/file.pdf")).toBeNull();
  });
});