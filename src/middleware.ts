import { routeAccessMap } from "./lib/settings";
import { NextRequest, NextResponse } from "next/server";

const matchers = Object.keys(routeAccessMap).map((route) => ({
  regex: new RegExp(`^${route}$`),
  allowedRoles: routeAccessMap[route],
}));

const isClerkConfigured =
  process.env.NEXT_PUBLIC_ENABLE_CLERK === "true" &&
  Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );

export default async function middleware(req: NextRequest, event: any) {
  if (isClerkConfigured) {
    const { clerkMiddleware, createRouteMatcher } = await import(
      "@clerk/nextjs/server"
    );
    const clerkMatchers = Object.keys(routeAccessMap).map((route) => ({
      matcher: createRouteMatcher([route]),
      allowedRoles: routeAccessMap[route],
    }));

    const handler = clerkMiddleware(async (auth, request) => {
      const { sessionClaims } = await auth();
      const role = (sessionClaims?.metadata as { role?: string })?.role;

      for (const { matcher, allowedRoles } of clerkMatchers) {
        if (matcher(request) && !allowedRoles.includes(role!)) {
          const redirectUrl = request.nextUrl.clone();
          redirectUrl.pathname = role ? `/${role}` : "/";
          return NextResponse.redirect(redirectUrl);
        }
      }
    });

    return handler(req, event);
  }

  const rawRole = req.cookies.get("lms_role")?.value;
  const role =
    rawRole === "admin" ||
    rawRole === "teacher" ||
    rawRole === "student" ||
    rawRole === "parent"
      ? rawRole
      : "admin";

  const pathname = req.nextUrl.pathname;
  for (const { regex, allowedRoles } of matchers) {
    if (regex.test(pathname) && !allowedRoles.includes(role)) {
      const redirectUrl = req.nextUrl.clone();
      redirectUrl.pathname = `/${role}`;
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};