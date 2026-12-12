import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "AML та Crypto Tracking — навчальна платформа",
  description:
    "Особиста платформа для навчання: протидія відмиванню грошей та відстеження криптовалют. Українською, простими словами.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="min-h-screen antialiased">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-bold text-slate-900">
              AML <span className="text-indigo-600">+ Crypto</span>
            </Link>
            <nav className="flex gap-4 text-sm font-medium">
              <Link href="/" className="text-slate-600 hover:text-indigo-600">
                Головна
              </Link>
              <Link href="/track/aml" className="text-slate-600 hover:text-indigo-600">
                AML
              </Link>
              <Link href="/track/crypto" className="text-slate-600 hover:text-indigo-600">
                Crypto
              </Link>
              <Link href="/glossary" className="text-slate-600 hover:text-indigo-600">
                Глоссарій
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          Навчальна платформа. Матеріали надаються виключно з метою освіти.
        </footer>
      </body>
    </html>
  );
}