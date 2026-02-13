import { NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";
import { routeAccessMap } from "./lib/settings";

const matchers = Object.entries(routeAccessMap).map(([route, roles]) => ({
  regex: new RegExp(`^${route}`),
  allowedRoles: roles,
}));

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;

    if (pathname.startsWith("/api/auth")) {
      return NextResponse.next();
    }

    const role = (req.nextauth?.token?.role as string | undefined)?.toLowerCase();
    if (pathname === "/") {
      return NextResponse.redirect(
        new URL(role ? `/${role}` : "/auth/signin", req.url)
      );
    }

    if (pathname.startsWith("/auth")) {
      return role
        ? NextResponse.redirect(new URL(`/${role}`, req.url))
        : NextResponse.next();
    }

    if (!role) {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    for (const { regex, allowedRoles } of matchers) {
      if (regex.test(pathname) && !allowedRoles.includes(role)) {
        return NextResponse.redirect(new URL(`/${role}`, req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        if (pathname.startsWith("/auth") || pathname.startsWith("/api/auth")) {
          return true;
        }
        return !!token;
      },
    },
    pages: {
      signIn: "/auth/signin",
    },
  }
);

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
