import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PORTAL_PATHS = ["/portal/login"];
const MOBILE_API_PREFIX = "/api/mobile";

function applyMobileApiCors(request: NextRequest, response: NextResponse) {
  const origin = request.headers.get("origin");
  if (origin) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Vary", "Origin");
    response.headers.set("Access-Control-Allow-Credentials", "true");
  } else {
    response.headers.set("Access-Control-Allow-Origin", "*");
  }
  response.headers.set(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, PUT, DELETE, OPTIONS",
  );
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith(MOBILE_API_PREFIX)) {
    if (request.method === "OPTIONS") {
      return applyMobileApiCors(request, new NextResponse(null, { status: 204 }));
    }
    return applyMobileApiCors(request, NextResponse.next());
  }

  if (!pathname.startsWith("/portal")) {
    return NextResponse.next();
  }

  if (PUBLIC_PORTAL_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const token = request.cookies.get("portal_session")?.value;
  if (!token) {
    const login = new URL("/portal/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/portal/:path*", "/api/mobile/:path*"],
};
