import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Aide et assistance — SANNESS",
  description: "Contacter l’équipe SANNESS pour obtenir de l’aide ou signaler un problème.",
  alternates: { canonical: "/aide" },
  openGraph: {
    type: "website",
    title: "Aide et assistance — SANNESS",
    description: "Contacter l’équipe SANNESS pour obtenir de l’aide ou signaler un problème.",
    url: "/aide",
    siteName: "SANNESS",
  },
};

export default function HelpPage(){return <main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:"30px 16px"}}><article style={{maxWidth:720,margin:"0 auto",padding:26,border:"1px solid #263c32",borderRadius:18,background:"#101914"}}><Link href="/parametres" style={{color:"#42d995"}}>← Retour aux paramètres</Link><p style={{marginTop:30,color:"#42d995",fontSize:11,fontWeight:800,letterSpacing:2}}>ASSISTANCE SANNESS</p><h1 style={{fontSize:34}}>Comment pouvons-nous vous aider ?</h1><p style={{color:"#aab8ae",lineHeight:1.7}}>Pour demander de l’aide, signaler un problème technique ou poser une question sur votre compte, écrivez à notre équipe depuis l’adresse e-mail associée à votre compte. N’envoyez jamais votre mot de passe ni vos codes de vérification.</p><a href="mailto:sangaresangare321@gmail.com?subject=Assistance%20SANNESS" style={{display:"inline-block",marginTop:12,padding:"13px 17px",borderRadius:10,background:"#20d58a",color:"#062014",fontWeight:850}}>Contacter l’assistance par e-mail</a><section style={{marginTop:28,paddingTop:20,borderTop:"1px solid #263c32"}}><h2 style={{fontSize:18}}>Ressources utiles</h2><p><Link href="/standards" style={{color:"#55dca0"}}>Standards de la communauté</Link></p><p><Link href="/confidentialite" style={{color:"#55dca0"}}>Politique de confidentialité</Link></p><p><Link href="/conditions" style={{color:"#55dca0"}}>Conditions d’utilisation</Link></p><p><Link href="/securite" style={{color:"#55dca0"}}>Sécurité du compte</Link></p></section><p style={{color:"#829489",fontSize:12,lineHeight:1.6}}>Le formulaire de contact intégré et le suivi des tickets ne sont pas encore disponibles ; ce lien ouvre votre application e-mail.</p></article></main>}
