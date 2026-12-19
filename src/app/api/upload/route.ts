import { clientIpFromHeaders } from "@/lib/client-ip";
import { rateLimit } from "@/lib/rate-limit";
import { serviceTokenMatches } from "@/lib/internal-auth";
import { saveUpload } from "@/lib/upload";

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("file");
  const kind = form.get("kind") === "product" ? "products" : "artwork";

  const ip = clientIpFromHeaders(request.headers);
  const limit = rateLimit(`upload:${kind}:${ip}`, kind === "products" ? 60 : 30, 60 * 60 * 1000);
  if (!limit.allowed) {
    return Response.json({ error: "Too many uploads. Please try again later." }, { status: 429 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 51 * 1024 * 1024) {
    return Response.json({ error: "Upload is too large." }, { status: 413 });
  }

  if (kind === "products" && !serviceTokenMatches(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(file instanceof File)) {
    return Response.json({ error: "No file received." }, { status: 400 });
  }

  try {
    const saved = await saveUpload(file, kind);
    return Response.json(saved);
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
}
