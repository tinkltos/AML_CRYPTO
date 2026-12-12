"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/", label: "Головна" },
  { href: "/track/aml", label: "AML" },
  { href: "/track/crypto", label: "Crypto" },
  { href: "/glossary", label: "Глосарій" },
];

export default function NavLinks() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <nav
      aria-label="Основна навігація"
      className="flex gap-1 rounded-full border border-slate-200 bg-slate-50 p-1"
    >
      {LINKS.map(({ href, label }) => {
        const active =
          href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              active
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-white hover:text-slate-900"
            }`}
          >
            {label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={logout}
        className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-white hover:text-rose-600"
      >
        Вийти
      </button>
    </nav>
  );
}