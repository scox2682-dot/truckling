import Link from "next/link";
import { accountsOn } from "@/lib/accounts";

export default function AccountHint() {
  if (!accountsOn) return null;
  return (
    <p className="fine-muted">
      Want this on your phone and your computer? <Link href="/my-company">Save it in My Company</Link>. It&apos;s optional.
    </p>
  );
}
