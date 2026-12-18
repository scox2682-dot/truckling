import { site } from "@/lib/site";

export default function IndependenceNotice() {
  return (
    <p className="notice" role="note">
      <strong>Heads up:</strong> {site.independenceNotice}
    </p>
  );
}
