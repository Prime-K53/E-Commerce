import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

export default function setup() {
  process.env.DATABASE_URL = "file:./test.db";
  rmSync("test.db", { force: true });
  execSync("npx prisma db push", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
  });
}