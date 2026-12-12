import type { Metadata } from "next";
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
        {children}
      </body>
    </html>
  );
}