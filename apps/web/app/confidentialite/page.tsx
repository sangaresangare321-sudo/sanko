import type { Metadata } from "next";
import { LegalDocument } from "@/components/LegalDocument";

export const metadata: Metadata = {
  title: "Politique de confidentialité — SANNESS",
  description: "Consultez la politique de confidentialité de SANNESS : données collectées, utilisation, sécurité, conservation et droits des membres.",
  alternates: { canonical: "/confidentialite" },
  openGraph: {
    type: "website",
    title: "Politique de confidentialité — SANNESS",
    description: "Comment SANNESS traite et protège les données personnelles de ses membres.",
    url: "/confidentialite",
    siteName: "SANNESS",
  },
};

export default function ConfidentialitePage(){return <LegalDocument kind="confidentialite"/>;}
