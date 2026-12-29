import Link from "next/link";

export default function FeatureDisabledPage() {
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#080d0b",color:"#f4f8f5",padding:24,textAlign:"center"}}>
    <section style={{maxWidth:520}}>
      <div style={{fontSize:12,letterSpacing:3,color:"#35d994",fontWeight:900}}>SANNESS</div>
      <h1 style={{fontSize:32}}>Fonction temporairement indisponible</h1>
      <p style={{color:"#aab8af",lineHeight:1.7}}>Cette fonction a été mise en pause par l’équipe SANNESS pour protéger la plateforme. Les espaces Communautés et SANNESS Marché restent temporairement indisponibles pendant la finalisation de leurs mécanismes de signalement et de modération.</p>
      <Link href="/" style={{color:"#45d99b",fontWeight:800}}>Retour à l’accueil</Link>
    </section>
  </main>;
}
