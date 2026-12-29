import Link from "next/link";
import type { checkTruck } from "@/lib/truck-check";

/** Which rules, and what the answer doesn't cover. */
export function TruckAnswerDetail({ result }: { result: Extract<ReturnType<typeof checkTruck>, { kind: "answer" }> }) {
  return (
    <>
      {result.oneState ? (
        <p>Your state sets most of the rest. Ask your state&apos;s transportation agency.</p>
      ) : (
        <ul className="truck-list">
          {result.items.map((item) => (
            <li key={item.name}>
              <Link href={item.url}>{item.name}</Link>: <strong>{item.answer}.</strong> {item.why}
            </li>
          ))}
        </ul>
      )}
      <p className="fine-muted">
        This covers federal rules for hauling as a business. Your state can add its own. It doesn&apos;t check what your truck can safely tow: that&apos;s in your owner&apos;s manual. Not sure? Ask FMCSA at 1-800-832-5660.
      </p>
    </>
  );
}
