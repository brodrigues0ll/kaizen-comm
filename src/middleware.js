import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

/**
 * Public student paths that must NOT require authentication.
 * Checked with startsWith so /student/login and /student/register
 * (including any sub-segments) remain accessible.
 */
const STUDENT_PUBLIC_PATHS = ["/student/login", "/student/register"];

export default withAuth(
  async function middleware(req) {
    const { pathname } = req.nextUrl;

    // Protect /student/* routes — exclude the public auth pages
    if (
      pathname.startsWith("/student") &&
      !STUDENT_PUBLIC_PATHS.some((p) => pathname.startsWith(p))
    ) {
      const token = req.cookies.get("student_token")?.value;

      if (!token) {
        const loginUrl = new URL("/student/login", req.url);
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
      }

      // NOTE: Full cryptographic JWT verification (signature + expiry) is
      // intentionally deferred to each Server Action / Route Handler via
      // getStudentSession(), because the Edge Runtime cannot reliably run
      // the Node.js crypto primitives required by jose in all environments.
      // The cookie check here stops unauthenticated users at the network
      // edge; a forged/expired token will be rejected server-side before
      // any sensitive data is accessed.
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized({ token, req }) {
        const { pathname } = req.nextUrl;

        // NextAuth guards /dashboard/* (except the login page itself)
        if (
          pathname.startsWith("/dashboard") &&
          !pathname.startsWith("/dashboard/login")
        ) {
          return !!token;
        }

        // All other paths — including /student/* — are handled by the
        // middleware function above, so let them through here.
        return true;
      },
    },
    pages: {
      signIn: "/dashboard/login",
    },
  },
);

export const config = {
  matcher: ["/dashboard/:path*", "/student/:path*"],
};
