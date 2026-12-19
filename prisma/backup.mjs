import { mkdir } from "node:fs/promises";
import path from "node:path";
import Database from "better-sqlite3";

const url = process.env.DATABASE_URL ?? "file:./dev.db";
const file = url.replace(/^file:/, "").split("?")[0];
const db = new Database(file);

const dir = path.join(process.cwd(), "backups");
await mkdir(dir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const destination = path.join(dir, `prime-printing-${stamp}.db`);

db.exec(`VACUUM INTO '${destination.replace(/'/g, "''")}'`);
db.close();

console.log(`Backup written to ${destination}`);