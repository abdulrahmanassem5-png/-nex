import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { updateSession } from "./lib/auth";

export async function middleware(request: NextRequest) {
  // Exclude static paths and API routes that don't need auth
  if (
    request.nextUrl.pathname.startsWith("/_next") ||
    request.nextUrl.pathname.startsWith("/api/auth") ||
    request.nextUrl.pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Update session on every request if it exists
  const updatedResponse = await updateSession(request);
  
  const isAuthPage = request.nextUrl.pathname === "/";
  const hasSession = !!request.cookies.get("session")?.value;

  // If on login page and logged in, redirect to dashboard
  if (isAuthPage && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // If not logged in and not on login page, redirect to login
  if (!isAuthPage && !hasSession) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // RBAC checks
  if (hasSession && !isAuthPage) {
    // We need to parse session cookie to get role for edge middleware
    try {
      const { jwtVerify } = await import("jose");
      const secretKey = process.env.SESSION_SECRET;
      const key = new TextEncoder().encode(secretKey);
      
      const token = request.cookies.get("session")?.value;
      if (token) {
        const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
        
        // Only ADMIN can access settings
        if (request.nextUrl.pathname.startsWith("/settings") && payload.role !== "ADMIN") {
          return NextResponse.redirect(new URL("/dashboard", request.url));
        }
      }
    } catch (e) {
      // Ignore parsing errors here, handled by global session check
    }
  }

  return updatedResponse || NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}
