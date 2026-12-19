import { describe, expect, it } from "vitest";
import { assertAllowedFile } from "@/lib/upload-policy";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=",
  "base64"
);
const pdf = Buffer.from("%PDF-1.4\n% fake pdf\n", "ascii");

describe("upload signatures", () => {
  it("accepts a valid PNG product image", async () => {
    await expect(
      assertAllowedFile(new File([png], "test.png", { type: "image/png" }), "products")
    ).resolves.toBeUndefined();
  });

  it("rejects a renamed PDF as PNG", async () => {
    await expect(
      assertAllowedFile(new File([pdf], "test.png", { type: "image/png" }), "products")
    ).rejects.toThrow();
  });

  it("rejects executable extensions", async () => {
    await expect(
      assertAllowedFile(new File([png], "test.exe", { type: "application/octet-stream" }), "artwork")
    ).rejects.toThrow();
  });

  it("rejects HTML disguised as AI", async () => {
    const html = Buffer.from("<!doctype html><script>alert(1)</script>", "utf8");
    await expect(
      assertAllowedFile(new File([html], "test.ai", { type: "application/octet-stream" }), "artwork")
    ).rejects.toThrow();
  });
});