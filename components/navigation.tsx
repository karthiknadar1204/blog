"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/", label: "Writing" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
];

export function Navigation() {
  const path = usePathname();
  const current = path.startsWith("/writing/") ? "/" : path;

  return (
    <nav aria-label="Main">
      {links.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>
          {label}
        </Link>
      ))}
      <ThemeToggle />
    </nav>
  );
}
