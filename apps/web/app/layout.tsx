import type { Metadata } from "next";
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";
import BuildVersion from "@/components/BuildVersion";
import ErrorReporter from "@/components/ErrorReporter";

export const metadata: Metadata = {
  title: "Sanko — Le monde se connecte",
  description: "Sanko, le réseau social qui rapproche le monde.",
  applicationName: "Sanko",
  manifest: "/manifest.webmanifest",
  themeColor: "#090d0c",
  appleWebApp: { capable: true, title: "SANKO", statusBarStyle: "black-translucent" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}<CookieConsent /><ErrorReporter /><BuildVersion /></body></html>;
}
