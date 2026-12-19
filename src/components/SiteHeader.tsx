import Link from "next/link";
import Mascot from "./Mascot";

const links = [
  { href: "/start", label: "Start a company" },
  { href: "/tracker", label: "Deadlines" },
  { href: "/lookup", label: "Lookup" },
  { href: "/about", label: "About" },
];

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" className="brand" aria-label="Truckling home">
          <Mascot pose="badge" size={44} decorative />
          <span className="brand-name">
            Truck<span>ling</span>
          </span>
        </Link>
        <nav className="nav" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
