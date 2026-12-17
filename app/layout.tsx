import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Karthik Nadar", template: "%s — Karthik Nadar" },
  description: "Personal writing by Karthik Nadar on backend engineering, infrastructure and building Marcel.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
