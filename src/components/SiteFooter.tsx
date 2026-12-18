import Link from "next/link";
import { site } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p>
            <strong>Truckling</strong> is a free, independent guide built by {site.founder} in {site.location}.
          </p>
          <p className="fine">
            Truckling is not a government website. We are not affiliated with FMCSA, USDOT or any government
            agency. We don&apos;t file anything for you, and we never charge fees. Always check the official
            source before you file.
          </p>
        </div>
        <div>
          <ul className="footer-links">
            <li><Link href="/about">About</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/disclaimer">Disclaimer</Link></li>
          </ul>
          <p className="fine" style={{ marginTop: 12 }}>
            © {site.copyrightYear} Truckling
          </p>
        </div>
      </div>
    </footer>
  );
}
