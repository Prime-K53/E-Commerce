import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { assertAllowedFile } from "./upload-policy";

export type UploadFolder = "artwork" | "products";

/**
 * Saves an upload to private storage (never under public/) and returns a
 * logical reference path. Files are served through authenticated routes only.
 */
export async function saveUpload(file: File, folder: UploadFolder): Promise<{ path: string; name: string }> {
  await assertAllowedFile(file, folder === "products" ? "products" : "artwork");

  const ext = path.extname(file.name).toLowerCase();
  const name = `${randomUUID()}${ext}`;
  const dir = path.join(process.cwd(), "data", "storage", folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));

  return { path: `/uploads/${folder}/${name}`, name: file.name };
}
