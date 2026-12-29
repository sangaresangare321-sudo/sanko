import Link from "next/link";

export default function MaintenancePage() {
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#080d0b",color:"#f4f8f5",padding:24,textAlign:"center"}}>
    <section style={{maxWidth:520}}>
      <div style={{fontSize:12,letterSpacing:3,color:"#35d994",fontWeight:900}}>SANNESS</div>
      <h1 style={{fontSize:34}}>Maintenance en cours</h1>
      <p style={{color:"#aab8af",lineHeight:1.7}}>SANNESS effectue une intervention temporaire. Le service sera de retour dès que possible.</p>
      <Link href="/connexion" style={{color:"#45d99b"}}>Connexion administrateur</Link>
    </section>
  </main>;
}
