import type { Metadata } from "next";
import Link from "next/link";

const copy = {
  fr: {
    badge: "LE RÉSEAU QUI RAPPROCHE",
    title: "Le monde se connecte ici.",
    intro: "Partagez vos moments, découvrez des voix nouvelles et créez des liens qui dépassent les frontières.",
    join: "Rejoindre SANKO", login: "J’ai déjà un compte",
    featuresTitle: "Un monde de connexions, à votre façon.",
    features: [
      ["Partagez", "Publiez vos idées, photos et vidéos avec votre communauté."],
      ["Découvrez", "Explorez des contenus, des créateurs et des communautés."],
      ["Échangez", "Discutez et gardez le lien avec les personnes qui comptent."]
    ],
    footer: "Un espace pour se rapprocher, partager et grandir ensemble."
  },
  en: {
    badge: "THE NETWORK THAT BRINGS US CLOSER",
    title: "The world connects here.",
    intro: "Share your moments, discover new voices and build connections beyond borders.",
    join: "Join SANKO", login: "I already have an account",
    featuresTitle: "A world of connections, your way.",
    features: [
      ["Share", "Post your ideas, photos and videos with your community."],
      ["Discover", "Explore content, creators and communities."],
      ["Connect", "Chat and stay close to the people who matter."]
    ],
    footer: "A space to connect, share and grow together."
  },
  es: {
    badge: "LA RED QUE NOS ACERCA",
    title: "El mundo se conecta aquí.",
    intro: "Comparte tus momentos, descubre nuevas voces y crea vínculos sin fronteras.",
    join: "Unirme a SANKO", login: "Ya tengo una cuenta",
    featuresTitle: "Un mundo de conexiones, a tu manera.",
    features: [
      ["Comparte", "Publica tus ideas, fotos y vídeos con tu comunidad."],
      ["Descubre", "Explora contenidos, creadores y comunidades."],
      ["Conecta", "Habla y mantén el contacto con quienes importan."]
    ],
    footer: "Un espacio para acercarnos, compartir y crecer juntos."
  },
  pt: {
    badge: "A REDE QUE NOS APROXIMA",
    title: "O mundo se conecta aqui.",
    intro: "Compartilhe momentos, descubra novas vozes e crie conexões sem fronteiras.",
    join: "Faça parte da SANKO", login: "Já tenho uma conta",
    featuresTitle: "Um mundo de conexões, do seu jeito.",
    features: [
      ["Compartilhe", "Publique ideias, fotos e vídeos com sua comunidade."],
      ["Descubra", "Explore conteúdos, criadores e comunidades."],
      ["Conecte-se", "Converse e fique perto de quem importa."]
    ],
    footer: "Um espaço para aproximar, compartilhar e crescer juntos."
  }
} as const;

export const metadata: Metadata = {
  title: "SANKO — Le monde se connecte",
  description: "Découvrez SANKO : partagez vos moments, explorez des communautés et connectez-vous au monde. Rejoignez la communauté SANKO.",
  alternates: { canonical: "/bienvenue" },
  openGraph: { title: "SANKO — Le monde se connecte", description: "Partagez vos moments et créez des liens qui dépassent les frontières.", type: "website", siteName: "SANKO", url: "/bienvenue" },
  twitter: { card: "summary", title: "SANKO — Le monde se connecte", description: "Partagez vos moments et connectez-vous au monde." },
};

export default async function BienvenuePage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const params = await searchParams;
  const requested = params.lang;
  const lang = requested === "en" || requested === "es" || requested === "pt" ? requested : "fr";
  const t = copy[lang];
  return <main style={{minHeight:"100vh",background:"radial-gradient(ellipse at 72% 8%,#164b35 0%,#0a1510 34%,#080d0b 72%)",color:"#f2f8f4",fontFamily:"Inter,ui-sans-serif,system-ui,sans-serif",overflow:"hidden"}}>
    <header style={{maxWidth:1120,margin:"auto",padding:"26px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:18}}>
      <Link href="/bienvenue" style={{display:"flex",alignItems:"center",gap:10,fontWeight:900,letterSpacing:3,fontSize:20}}><span style={{width:34,height:34,borderRadius:11,display:"grid",placeItems:"center",background:"linear-gradient(145deg,#39e8a0,#08764a)",color:"#06150e",fontSize:25}}>s</span>SANKO</Link>
      <nav aria-label="Language" style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {(["fr","en","es","pt"] as const).map(code=><Link key={code} href={`/bienvenue?lang=${code}`} hrefLang={code} aria-current={lang===code?"page":undefined} style={{padding:"7px 10px",borderRadius:9,border:"1px solid "+(lang===code?"#2bd890":"#26372d"),background:lang===code?"#173a29":"transparent",fontSize:12,fontWeight:750}}>{code.toUpperCase()}</Link>)}
      </nav>
    </header>
    <section style={{maxWidth:1120,margin:"auto",padding:"clamp(64px,10vw,124px) 24px 86px",display:"grid",gridTemplateColumns:"minmax(0,1.15fr) minmax(260px,.85fr)",gap:50,alignItems:"center"}}>
      <div>
        <p style={{color:"#55e6a4",fontSize:11,fontWeight:850,letterSpacing:2.4}}>{t.badge}</p>
        <h1 style={{fontSize:"clamp(46px,7vw,82px)",lineHeight:.99,letterSpacing:"-4px",margin:"22px 0",maxWidth:720}}>{t.title}</h1>
        <p style={{color:"#a9b9af",fontSize:18,lineHeight:1.75,maxWidth:600}}>{t.intro}</p>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:34}}>
          <Link href="/inscription" style={{background:"#27d88d",color:"#04140c",padding:"15px 22px",borderRadius:12,fontWeight:850}}>{t.join} ↗</Link>
          <Link href="/connexion" style={{border:"1px solid #34483b",padding:"15px 22px",borderRadius:12,color:"#e3eee7",fontWeight:700}}>{t.login}</Link>
        </div>
      </div>
      <div aria-hidden="true" style={{minHeight:360,position:"relative",display:"grid",placeItems:"center"}}>
        <div style={{position:"absolute",width:"min(78vw,350px)",aspectRatio:"1",borderRadius:"50%",background:"radial-gradient(circle,#2be69a44 0%,#1b8d5b1c 48%,transparent 70%)",filter:"blur(8px)"}}/>
        <div style={{position:"relative",width:"min(78vw,330px)",aspectRatio:"1",borderRadius:38,border:"1px solid #2d6549",background:"linear-gradient(145deg,#193d2b,#0c1711 72%)",boxShadow:"0 35px 100px #0009",display:"grid",placeItems:"center",transform:"rotate(-5deg)"}}>
          <div style={{width:"72%",aspectRatio:"1",borderRadius:"50%",border:"1px solid #4ae8a366",display:"grid",placeItems:"center",boxShadow:"0 0 65px #27d88d22"}}><span style={{fontSize:110,fontWeight:950,color:"#45e6a0",textShadow:"0 0 40px #27d88d55"}}>s</span></div>
          <span style={{position:"absolute",bottom:25,fontSize:11,letterSpacing:5,fontWeight:900,color:"#b8e8ce"}}>SANKO</span>
        </div>
      </div>
    </section>
    <section style={{maxWidth:1120,margin:"auto",padding:"12px 24px 90px"}}>
      <h2 style={{fontSize:"clamp(27px,4vw,42px)",letterSpacing:-1.5,marginBottom:24}}>{t.featuresTitle}</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
        {t.features.map(([title,description],i)=><article key={title} style={{padding:24,border:"1px solid #23382b",borderRadius:18,background:"linear-gradient(145deg,#14231a,#0d1511)"}}><span style={{color:"#45e6a0",fontSize:12,fontWeight:900}}>0{i+1}</span><h3 style={{fontSize:20,margin:"16px 0 8px"}}>{title}</h3><p style={{color:"#9eafa4",lineHeight:1.7,fontSize:14,margin:0}}>{description}</p></article>)}
      </div>
    </section>
    <footer style={{borderTop:"1px solid #1c2b22",padding:"24px",textAlign:"center",color:"#83968a",fontSize:13}}>{t.footer} · <Link href="/confidentialite">Confidentialité</Link> · <Link href="/conditions">Conditions</Link></footer>
    <style jsx>{`@media(max-width:760px){section:first-of-type{grid-template-columns:1fr!important;padding-top:65px!important;gap:18px!important}section:first-of-type>div[aria-hidden="true"]{min-height:260px!important}}`}</style>
  </main>;
}
