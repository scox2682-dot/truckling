import "server-only";
import { currentUser } from "@clerk/nextjs/server";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { accountsOn } from "@/lib/accounts";
import { redisConfig } from "@/lib/storage";

/** Only the owner, signed in with the verified address in ADMIN_EMAIL. Everyone else sees "page not found". */
export async function ownerOnly(): Promise<string> {
  await connection();
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!accountsOn || !owner || !redisConfig()) notFound();
  const email = (await currentUser())?.primaryEmailAddress;
  if (email?.verification?.status !== "verified" || email.emailAddress.toLowerCase() !== owner) notFound();
  return owner;
}
