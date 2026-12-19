import { NextResponse } from "next/server";

export function middleware(request: Request) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/uploads/")) {
    // Private customer files are never served publicly; use authenticated routes.
    return new Response(null, { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/uploads/:path*",
};
