import { randomUUID } from "node:crypto";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";

export interface StorageProvider {
  save(data: Buffer, meta: { originalName: string; mime: string; folder?: string }): Promise<{ key: string }>;
  read(key: string): Promise<Buffer | null>;
  url(key: string): string | null; // null = no public URL (private files)
}

const ROOT = path.join(process.cwd(), "data", "storage");

class LocalStorage implements StorageProvider {
  async save(data: Buffer, meta: { originalName: string; mime: string; folder?: string }) {
    await mkdir(path.join(ROOT, meta.folder ?? "customer"), { recursive: true });
    const key = `${meta.folder ?? "customer"}/${randomUUID()}-${Date.now()}`;
    await writeFile(path.join(ROOT, key), data);
    return { key };
  }
  async read(key: string) {
    try {
      return await readFile(path.join(ROOT, key));
    } catch {
      return null;
    }
  }
  url() {
    return null; // private: served through authenticated routes only
  }
}

export const storage: StorageProvider = new LocalStorage();
