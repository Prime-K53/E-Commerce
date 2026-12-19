import { db } from "./db";

export type Settings = Record<string, string>;

export async function getSettings(): Promise<Settings> {
  const rows = await db.setting.findMany({ select: { key: true, value: true } });
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export function setting(settings: Settings, key: string, fallback = ""): string {
  return settings[key] ?? fallback;
}