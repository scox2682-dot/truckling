"use client";

import { track } from "@/lib/ga";
import { melangeLabel, melangeUrl } from "@/lib/melange";
import { readArrival } from "./ArrivalNote";

export default function MelangeQuoteButton() {
  // The label is filled in as the button is used, after the arrival note has been taken.
  const label = (e: React.SyntheticEvent<HTMLAnchorElement>) => {
    e.currentTarget.href = melangeUrl(melangeLabel(readArrival()));
  };
  return (
    <a
      className="btn"
      href={melangeUrl()}
      onPointerDown={label}
      onClick={(e) => {
        label(e);
        track("quote_click");
      }}
      onKeyDown={label}
    >
      Need a turbo? Get a quote
    </a>
  );
}
