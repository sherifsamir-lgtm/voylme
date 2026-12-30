import { NextRequest, NextResponse } from "next/server";

const safeFlightViews = new Set(["/flights/payment", "/flights/confirmation"]);

/**
 * Temporary, fail-closed flight preview boundary.
 * This is not production authorization or a payment integration.
 * Older prototype routes can contain synthetic fares or personal-data fields.
 */
export function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname.replace(/\/$/, "") || "/";
  let response: NextResponse;
  if (req.method !== "GET" && req.method !== "HEAD") {
    response = new NextResponse("Preview only; transactions are disabled.", {
      status: 405, headers: { Allow: "GET, HEAD" },
    });
  } else if (pathname.startsWith("/flights") && !safeFlightViews.has(pathname)) {
    response = NextResponse.redirect(new URL("/journey-preview#trip-brief", req.url), 303);
  } else if (safeFlightViews.has(pathname) && Array.from(req.nextUrl.searchParams.keys()).some(key => key !== "_rsc")) {
    // Do not forward caller-controlled IDs, amounts or personal data.
    response = NextResponse.redirect(new URL(pathname, req.url), 303);
  } else {
    response = NextResponse.next();
  }
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Content-Security-Policy", "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'");
  response.headers.set("Permissions-Policy", "camera=(), geolocation=(), microphone=(self)");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
export const config = {
  matcher: ["/flights/:path*", "/journey-preview", "/discovery-preview", "/experience-preview", "/splash-review"],
};
