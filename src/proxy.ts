import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { accountsOn } from "@/lib/accounts";
import { site } from "@/lib/site";

// Reads the sign-in on the three places that need it. Every other page skips this.
export default accountsOn
  ? clerkMiddleware({ authorizedParties: process.env.NODE_ENV === "production" ? [site.url] : ["http://localhost:3000"] })
  : () => NextResponse.next();

export const config = { matcher: ["/my-company/:path*", "/api/company/:path*", "/dispatch-log/:path*"] };
