import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import { accountsOn } from "@/lib/accounts";
import { site } from "@/lib/site";

/** Shows the normal "Wrong turn" page with a true 404. */
const missing = (req: NextRequest) => NextResponse.rewrite(new URL("/wrong-turn", req.url));
const isPrivatePage = (req: NextRequest) => req.nextUrl.pathname.startsWith("/dispatch-log");

// Reads the sign-in on the three places that need it. Every other page skips this.
// The private page also checks for itself that the visitor is the owner.
export default accountsOn
  ? clerkMiddleware(
      async (auth, req) => {
        if (isPrivatePage(req) && !(await auth()).userId) return missing(req);
      },
      { authorizedParties: process.env.NODE_ENV === "production" ? [site.url] : ["http://localhost:3000"] },
    )
  : (req: NextRequest) => (isPrivatePage(req) ? missing(req) : NextResponse.next());

export const config = { matcher: ["/my-company/:path*", "/api/company/:path*", "/dispatch-log/:path*"] };
