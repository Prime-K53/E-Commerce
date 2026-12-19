import { timingSafeEqual } from "node:crypto";

export function serviceTokenMatches(request: Request): boolean {
  const provided = request.headers.get("x-service-token") ?? "";
  const expected = process.env.ADMIN_SERVICE_TOKEN ?? "";
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function serviceActor(): string {
  return process.env.INTERNAL_SERVICE_ID ?? "backend-service";
}
