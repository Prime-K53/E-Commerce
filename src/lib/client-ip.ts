import { headers } from "next/headers";

export function clientIpFromHeaders(input: Headers): string {
  const forwarded = input.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return input.get("x-real-ip")?.trim() || "unknown";
}

export async function currentClientIp(): Promise<string> {
  return clientIpFromHeaders(await headers());
}