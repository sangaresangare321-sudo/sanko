"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
type Choices={essential:true;preferences:boolean;analytics:boolean;advertising:boolean;savedAt:string};
const KEY="sanko-cookie-consent-v1";
const base={essential:true as const,preferences:false,analytics:false,advertising:false};
export default function CookieConsent(){
 const [saved,setSaved]=useState<Choices|null>(null),[open,setOpen]=useState(false),[ready,setReady]=useState(false),[draft,setDraft]=useState(base);
 useEffect(()=>{try{const raw=localStorage.getItem(KEY);if(raw){const v=JSON.parse(raw);if(typeof v.preferences==="boolean"&&typeof v.analytics==="boolean"&&typeof v.advertising==="boolean")setSaved({...base,...v});}}catch{}setReady(true)},[]);
 useEffect(()=>{const manage=()=>{setDraft(saved?{...base,preferences:saved.preferences,analytics:saved.analytics,advertising:saved.advertising}:base);setOpen(true)};window.addEventListener("sanko:cookie-settings",manage);return()=>window.removeEventListener("sanko:cookie-settings",manage)},[saved]);
 function save(v:typeof base){const choice={...v,savedAt:new Date().toISOString()};try{localStorage.setItem(KEY,JSON.stringify(choice))}catch{}setSaved(choice);setOpen(false)}
 // Do not render a blocking overlay until the stored consent has been checked.
 if(!ready||(saved&&!open))return null;
 return <div role="region" aria-label="Choix des cookies" style={s.backdrop}><section role="dialog" aria-modal="true" aria-labelledby="cookie-title" style={s.panel}>
 <div style={s.top}><b style={{color:"#42d995",fontSize:10,letterSpacing:2}}>SANNESS · VOTRE CONFIDENTIALITÉ</b><button onClick={()=>save(base)} aria-label="Refuser et fermer" style={s.close}>×</button></div>
 <h2 id="cookie-title" style={s.title}>Vos choix en matière de cookies</h2><p style={s.copy}>Les éléments nécessaires à la connexion et à la sécurité restent actifs. Les catégories facultatives sont désactivées tant que vous ne les avez pas acceptées.</p>
 <div style={s.list}><div style={s.item}><span><b>Essentiels</b><small>Connexion, session et sécurité.</small></span><b style={{color:"#42d995",fontSize:11}}>Toujours actifs</b></div>
 {([["preferences","Préférences","Langue et affichage."],["analytics","Mesure d’audience","Statistiques d’utilisation."],["advertising","Publicité","Mesure et personnalisation publicitaire, si ces outils sont ajoutés."]] as const).map(([key,label,desc])=><label key={key} style={s.item}><span><b>{label}</b><small>{desc}</small></span><input type="checkbox" checked={draft[key]} onChange={e=>setDraft(v=>({...v,[key]:e.target.checked}))} style={{width:19,height:19,accentColor:"#20d58a"}}/></label>)}</div>
 <p style={s.note}>Aucun Pixel publicitaire SANNESS ni outil de publicité comportementale n’est activé par cette application à ce jour. Choisir une catégorie ne charge aucun outil qui n’est pas intégré.</p>
 <div style={s.actions}><button style={s.secondary} onClick={()=>save(base)}>Tout refuser</button><button style={s.secondary} onClick={()=>save(draft)}>Enregistrer</button><button style={s.primary} onClick={()=>save({...base,preferences:true,analytics:true,advertising:true})}>Tout accepter</button></div>
 <Link href="/cookies" style={s.link}>Lire la politique relative aux cookies</Link></section></div>
}
const s:Record<string,React.CSSProperties>={backdrop:{position:"fixed",zIndex:1000,inset:0,display:"grid",placeItems:"end center",padding:16,background:"#0009"},panel:{width:"min(100%,680px)",maxHeight:"88vh",overflowY:"auto",padding:22,border:"1px solid #31513e",borderRadius:20,background:"#101914",color:"#f1f6f2",boxShadow:"0 20px 80px #000b"},top:{display:"flex",justifyContent:"space-between",alignItems:"center"},close:{border:0,background:"transparent",color:"#a9b8ad",fontSize:25},title:{fontSize:23,margin:"12px 0 8px"},copy:{fontSize:13,lineHeight:1.65,color:"#aebbb2"},list:{borderTop:"1px solid #263c32",borderBottom:"1px solid #263c32"},item:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,padding:"12px 2px",borderBottom:"1px solid #1d2b23",fontSize:13},note:{fontSize:11,lineHeight:1.5,color:"#89998e"},actions:{display:"flex",flexWrap:"wrap",gap:8,marginTop:14},secondary:{flex:"1 1 130px",border:"1px solid #365440",borderRadius:10,padding:11,background:"#15231a",color:"#e5eee8",fontSize:12,fontWeight:750},primary:{flex:"1 1 130px",border:0,borderRadius:10,padding:11,background:"#20d58a",color:"#062014",fontSize:12,fontWeight:850},link:{display:"inline-block",marginTop:13,color:"#65dfa8",fontSize:11,textDecoration:"underline"}};
