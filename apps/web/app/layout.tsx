import type { Metadata } from "next";
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";
import BuildVersion from "@/components/BuildVersion";
import ErrorReporter from "@/components/ErrorReporter";

export const metadata: Metadata = {
  title: "SANNESS — Le monde se connecte",
  description: "SANNESS, le réseau social qui rapproche le monde.",
  applicationName: "SANNESS",
  manifest: "/manifest.webmanifest",
  themeColor: "#090d0c",
  appleWebApp: { capable: true, title: "SANNESS", statusBarStyle: "black-translucent" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}<CookieConsent /><ErrorReporter /><BuildVersion /></body></html>;
}
