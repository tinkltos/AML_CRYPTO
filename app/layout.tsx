import type { Metadata } from "next";
import Link from "next/link";
import NavLinks from "@/components/NavLinks";
import "./globals.css";

export const metadata: Metadata = {
  title: "AML та Crypto Tracking — навчальна платформа",
  description:
    "Особиста платформа для навчання: протидія відмиванню грошей та відстеження криптовалют. Українською, простими словами.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="min-h-screen bg-gradient-to-br from-violet-100 via-fuchsia-50 to-white antialiased">
        <header className="sticky top-0 z-10 border-b border-violet-100 bg-white/80 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-sm font-black text-white">
                A
              </span>
              <span className="text-lg font-bold text-slate-900">
                AML <span className="text-violet-600">+ Crypto</span>
              </span>
            </Link>
            <NavLinks />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="border-t border-violet-100 bg-white/60 py-6 text-center text-xs text-slate-400">
          Навчальна платформа. Матеріали надаються виключно з метою освіти.
        </footer>
      </body>
    </html>
  );
}