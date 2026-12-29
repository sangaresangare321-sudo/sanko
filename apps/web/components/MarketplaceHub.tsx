"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import ReportButton from "@/components/ReportButton";

type Listing = { id:string; seller_id:string; title:string; description:string; price_xof:number; category:string; city:string; status:string; created_at:string; };
type Profile = { id:string; username:string|null; full_name:string|null; nom:string|null; prenom:string|null; };
const categories = [
  ["electronique","Électronique"],["mode","Mode & beauté"],["maison","Maison"],["vehicules","Véhicules"],
  ["immobilier","Immobilier"],["services","Services"],["loisirs","Loisirs"],["autres","Autres"],
] as const;
function sellerName(profile?:Profile) { return profile?.full_name?.trim() || [profile?.prenom,profile?.nom].filter(Boolean).join(" ") || profile?.username || "Vendeur SANKO"; }
function money(value:number) { return new Intl.NumberFormat("fr-FR").format(Number(value))+" F CFA"; }

export default function MarketplaceHub({currentUserId,initialListings,profiles}:{currentUserId:string|null;initialListings:Listing[];profiles:Profile[]}) {
  const [listings,setListings]=useState(initialListings);
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("all");
  const [city,setCity]=useState("");
  const [showForm,setShowForm]=useState(false);
  const [title,setTitle]=useState("");
  const [description,setDescription]=useState("");
  const [price,setPrice]=useState("");
  const [listingCategory,setListingCategory]=useState("autres");
  const [listingCity,setListingCity]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [shareMessage,setShareMessage]=useState("");
  const byId=useMemo(()=>new Map(profiles.map(profile=>[profile.id,profile])),[profiles]);
  const filtered=listings.filter(item=>
    (category==="all"||item.category===category) &&
    (!city.trim()||item.city.toLocaleLowerCase("fr").includes(city.trim().toLocaleLowerCase("fr"))) &&
    (!query.trim()||[item.title,item.description,item.city].join(" ").toLocaleLowerCase("fr").includes(query.trim().toLocaleLowerCase("fr")))
  );

  async function shareListing(item: Listing) {
    const url = `${window.location.origin}/marche#annonce-${item.id}`;
    const text = `${item.title} — ${money(item.price_xof)}\n${item.description}\nDécouvre cette annonce sur SANKO : ${url}`;
    try {
      if (navigator.share) await navigator.share({ title: item.title, text, url });
      else { await navigator.clipboard.writeText(text); setShareMessage("Lien et présentation du produit copiés. Tu peux les partager où tu veux."); }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setShareMessage("Partage indisponible sur cet appareil. Réessaie ou copie le lien depuis la barre d’adresse.");
    }
  }

  async function publish(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(!currentUserId||busy)return;
    setBusy(true);setMessage("");
    try {
      const supabase=createClient();
      const payload={seller_id:currentUserId,title:title.trim(),description:description.trim(),price_xof:Number(price),category:listingCategory,city:listingCity.trim(),status:"active"};
      const {data,error}=await supabase.from("marketplace_listings").insert(payload).select("id,seller_id,title,description,price_xof,category,city,status,created_at").single();
      if(error)throw error;
      setListings(current=>[data as Listing,...current]);
      setTitle("");setDescription("");setPrice("");setListingCity("");setListingCategory("autres");setShowForm(false);
      setMessage("Annonce publiée sur SANKO Marché.");
    } catch(error) { setMessage(error instanceof Error?error.message:"Publication impossible. Réessaie."); }
    finally { setBusy(false); }
  }

  return <main style={s.page}><div style={s.wrap}>
    <nav style={s.nav}><Link href="/">← Accueil</Link><Link href="/videos">SANKO Vidéos</Link><Link href="/decouvrir">Découvrir</Link></nav>
    <header style={s.hero}><span style={s.eyebrow}>ACHETER · VENDRE · ÉCHANGER</span><h1>SANKO Marché</h1><p>Les bonnes trouvailles et les services de ta communauté, au même endroit. Publie gratuitement tes produits et partage tes annonces pour les faire connaître.</p>
      {currentUserId?<button style={s.primary} onClick={()=>setShowForm(value=>!value)}>{showForm?"Fermer le formulaire":"＋ Déposer une annonce"}</button>:<Link href="/connexion" style={s.primary}>Connecte-toi pour vendre</Link>}
    </header>
    {showForm&&<form onSubmit={publish} style={s.form}>
      <h2>Nouvelle annonce</h2>
      <label style={s.label}>Titre<input style={s.field} required minLength={5} maxLength={100} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex. Vélo en bon état"/></label>
      <label style={s.label}>Description<textarea style={s.field} required minLength={10} maxLength={2000} rows={4} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Décris l’article ou le service avec précision."/></label>
      <div style={s.formGrid}><label style={s.label}>Prix (F CFA)<input style={s.field} required type="number" min="0" max="1000000000000" step="1" value={price} onChange={e=>setPrice(e.target.value)} placeholder="25000"/></label>
        <label style={s.label}>Catégorie<select style={s.field} value={listingCategory} onChange={e=>setListingCategory(e.target.value)}>{categories.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      </div>
      <label style={s.label}>Ville<input style={s.field} required minLength={2} maxLength={80} value={listingCity} onChange={e=>setListingCity(e.target.value)} placeholder="Abidjan, Bouaké, Yamoussoukro…"/></label>
      <p style={s.hint}>Les annonces sont publiques. N’ajoute pas de numéro privé ni d’informations sensibles dans la description. La messagerie SANKO permet de poursuivre les échanges.</p>
      <button disabled={busy} style={s.primary}>{busy?"Publication…":"Publier l’annonce"}</button>
    </form>}
    {message&&<p role="status" style={s.notice}>{message}</p>}{shareMessage&&<p role="status" style={s.notice}>{shareMessage}</p>}
    <section style={s.filters}><input style={s.field} aria-label="Rechercher une annonce" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un article ou un service…"/><input style={s.field} aria-label="Filtrer par ville" value={city} onChange={e=>setCity(e.target.value)} placeholder="Ville"/><select style={s.field} aria-label="Filtrer par catégorie" value={category} onChange={e=>setCategory(e.target.value)}><option value="all">Toutes les catégories</option>{categories.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></section>
    <div style={s.resultHead}><h2>Les annonces récentes</h2><span>{filtered.length} résultat(s)</span></div>
    {filtered.length===0?<section style={s.empty}><div style={{fontSize:36}}>⌕</div><b>Aucune annonce pour ces critères.</b><p>Essaie une autre recherche ou dépose la première annonce.</p></section>:
      <section style={s.grid}>{filtered.map(item=><article id={`annonce-${item.id}`} key={item.id} style={s.card}>
        <div style={s.cardTop}><span style={s.category}>{categories.find(([value])=>value===item.category)?.[1]??"Autres"}</span><span style={s.price}>{money(item.price_xof)}</span></div>
        <h3>{item.title}</h3><p style={s.description}>{item.description}</p><div style={s.meta}><span>⌖ {item.city}</span><span>{new Date(item.created_at).toLocaleDateString("fr-FR")}</span></div>
        <div style={s.seller}><span><b>{sellerName(byId.get(item.seller_id))}</b><small>{byId.get(item.seller_id)?.username?"@"+byId.get(item.seller_id)?.username:"Vendeur SANKO"}</small></span><Link href={"/profil/"+(byId.get(item.seller_id)?.username||item.seller_id)}>Profil</Link></div>
        <div style={{marginTop:10}}><ReportButton targetId={item.id} targetType="marketplace_listing" currentUserId={currentUserId} reportedUserId={item.seller_id} /></div><button type="button" onClick={()=>void shareListing(item)} style={{...s.contact,width:"100%",border:0,cursor:"pointer"}}>Partager / promouvoir ce produit ↗</button>{currentUserId&&currentUserId!==item.seller_id&&<Link href={"/messages?to="+item.seller_id} style={s.contact}>Contacter via SANKO Messages →</Link>}
      </article>)}</section>}
    <footer style={s.footer}>SANKO Marché · Transactions entre membres. Vérifie toujours l’article et le vendeur avant tout paiement.</footer>
  </div></main>;
}
const s:Record<string,React.CSSProperties>={
 page:{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:"26px 18px"},
 wrap:{maxWidth:1100,margin:"0 auto"},
 nav:{display:"flex",gap:18,flexWrap:"wrap",fontSize:13,color:"#42d995"},
 hero:{padding:"44px 0 24px"},
 eyebrow:{fontSize:11,fontWeight:800,letterSpacing:2,color:"#42d995"},
 primary:{display:"inline-block",border:0,borderRadius:11,padding:"12px 18px",background:"#20d58a",color:"#062014",fontWeight:850,cursor:"pointer",fontSize:14,textDecoration:"none"},
 form:{display:"grid",gap:14,padding:22,marginBottom:22,border:"1px solid #2b4939",borderRadius:18,background:"#101914"},
 label:{display:"grid",gap:7,fontSize:13,fontWeight:700,color:"#dce5df"},
 field:{width:"100%",minWidth:0,boxSizing:"border-box",border:"1px solid #30483b",borderRadius:10,padding:12,background:"#0a120e",color:"#f4f8f5",font:"inherit"},
 formGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12},
 hint:{color:"#9baaa1",fontSize:12,lineHeight:1.6},
 notice:{color:"#78e5a9",fontSize:13},
 filters:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:10,padding:14,border:"1px solid #263c32",borderRadius:15,background:"#101914"},
 resultHead:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,margin:"24px 0 14px"},
 grid:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,280px),1fr))",gap:14},
 card:{padding:18,border:"1px solid #263c32",borderRadius:16,background:"linear-gradient(145deg,#14221a,#0f1712)",minWidth:0},
 cardTop:{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center"},
 category:{fontSize:11,color:"#a4d8b9",background:"#1a3527",padding:"6px 9px",borderRadius:20},
 price:{fontSize:16,fontWeight:900,color:"#5ce4a2"},
 description:{color:"#bdc9c1",fontSize:13,lineHeight:1.6,whiteSpace:"pre-wrap",overflowWrap:"anywhere"},
 meta:{display:"flex",justifyContent:"space-between",gap:8,color:"#8fa096",fontSize:11,paddingBottom:12,borderBottom:"1px solid #263c32"},
 seller:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,paddingTop:12,fontSize:12},
 contact:{display:"block",marginTop:14,padding:10,borderRadius:9,textAlign:"center",background:"#183426",color:"#7ce9b1",fontWeight:800,fontSize:12},
 empty:{padding:40,textAlign:"center",border:"1px solid #263c32",borderRadius:18,color:"#a8b6ad"},
 footer:{padding:"36px 0",fontSize:12,color:"#83938a",lineHeight:1.6}
};
