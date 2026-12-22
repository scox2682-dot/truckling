import Link from "next/link";
import { accountsOn } from "@/lib/accounts";
import { ACCOUNTS } from "@/lib/social";
import { site } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p>
            <strong>Truckling</strong> is a free, independent guide based in {site.location}.
          </p>
          <p className="fine">
            Truckling is not a government website. We are not affiliated with FMCSA, USDOT or any government
            agency. We never charge fees to file anything. You always file directly with the agencies. Always
            check the official source before you file.
          </p>
        </div>
        <div>
          <ul className="footer-links">
            <li><Link href="/guides">Guides</Link></li>
            <li><Link href="/rocco">Rocco&apos;s episodes</Link></li>
            {accountsOn && <li><Link href="/my-company">My Company</Link></li>}
            <li><Link href="/about">About</Link></li>
            <li><Link href="/about#feedback">Feedback</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/unsubscribe">Stop emails</Link></li>
            <li><Link href="/disclaimer">Disclaimer</Link></li>
          </ul>
          <p style={{ margin: "12px 0 0" }}>
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </p>
          <p className="fine" style={{ marginTop: 12 }}>
            Follow us:{" "}
            {ACCOUNTS.map((a, i) => (
              <span key={a.name}>
                {i > 0 && " · "}
                <a href={a.url} target="_blank" rel="noopener noreferrer">{a.name}</a>
              </span>
            ))}
          </p>
          <p className="fine" style={{ marginTop: 12 }}>
            © {site.copyrightYear} Truckling
          </p>
        </div>
      </div>
    </footer>
  );
}
