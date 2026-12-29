import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter, Nunito } from "next/font/google";
import "./globals.css";
import AskDispatcher from "@/components/AskDispatcher";
import AccountSync from "@/components/AccountSync";
import ArrivalNote from "@/components/ArrivalNote";
import EmailVisit from "@/components/EmailVisit";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import VisitorStats from "@/components/VisitorStats";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { accountsOn } from "@/lib/accounts";
import { GA_ID } from "@/lib/ga";
import { site } from "@/lib/site";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["700", "800", "900"], display: "swap" });
const tall = Barlow_Condensed({ variable: "--font-tall", subsets: ["latin"], weight: ["700", "800"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Truckling: a friendly guide to starting a trucking company",
    template: "%s | Truckling",
  },
  description: site.description,
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", url: "./" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0F5E63",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${nunito.variable} ${tall.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <AskDispatcher />
        {accountsOn && <AccountSync />}
        <VisitorStats />
        <ArrivalNote />
        <EmailVisit />
        {GA_ID && <GoogleAnalytics />}
      </body>
    </html>
  );
}
