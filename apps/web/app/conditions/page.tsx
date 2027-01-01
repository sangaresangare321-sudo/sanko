import type { Metadata } from "next";
import { LegalDocument } from "@/components/LegalDocument";

export const metadata: Metadata = {
  title: "Conditions générales d’utilisation — SANNESS",
  description: "Consultez les conditions générales d’utilisation de SANNESS, les règles du compte, des contenus, de la modération et de la sécurité.",
  alternates: { canonical: "/conditions" },
  openGraph: {
    type: "website",
    title: "Conditions générales d’utilisation — SANNESS",
    description: "Les conditions d’accès et d’utilisation du réseau social SANNESS.",
    url: "/conditions",
    siteName: "SANNESS",
  },
};

export default function ConditionsPage(){return <LegalDocument kind="conditions"/>;}
