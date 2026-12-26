import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sanko — Le monde se connecte",
  description: "Sanko, le réseau social qui rapproche le monde.",
  applicationName: "Sanko",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
