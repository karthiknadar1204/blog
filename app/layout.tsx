import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "next-themes";
import { Navigation } from "@/components/navigation";
import { ExternalLink } from "@/components/external-link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Karthik Nadar", template: "%s — Karthik Nadar" },
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
  description: "Personal writing by Karthik Nadar on backend engineering, infrastructure and building Marcel.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" disableTransitionOnChange>
          <header className="masthead">
            <Link href="/" aria-label="Karthik Nadar, home" className="monogram">
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <path d="M16 7h11l-7 29 19-19h14L32 37l13 20H32L19 37l-5 20H4zm32 44a6 6 0 1 1 12 0 6 6 0 0 1-12 0" />
              </svg>
            </Link>
            <Navigation />
          </header>
          <main>{children}</main>
          <footer>
            <span>© {new Date().getFullYear()} Karthik Nadar</span>
            <ExternalLink href="https://github.com/karthiknadar1204">GitHub</ExternalLink>
            <a href="/rss.xml">RSS</a>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
