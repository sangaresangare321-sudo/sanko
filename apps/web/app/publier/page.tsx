"use client";

import Link from "next/link";
import { FormEvent,useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function PublishPage(){
 const router=useRouter();
 const [content,setContent]=useState("");
 const [mediaUrl,setMediaUrl]=useState("");
 const [mediaType,setMediaType]=useState<"image"|"video">("image");
 const [message,setMessage]=useState("");
 const [loading,setLoading]=useState(false);

 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setLoading(true);setMessage("");
  try{
   const supabase=createClient();
   const {data:{user}}=await supabase.auth.getUser();
   if(!user){router.replace("/connexion");return;}
   if(!content.trim()&&!mediaUrl.trim()) throw new Error("Ajoutez un texte ou un lien média.");
   if(mediaUrl.trim()&&!/^https:\/\//i.test(mediaUrl.trim())) throw new Error("Le lien média doit commencer par https://.");
   const {error}=await supabase.from("posts").insert({
    author_id:user.id,user_id:user.id,content:content.trim(),texte:content.trim(),
    media_url:mediaUrl.trim()||null,media:mediaUrl.trim()||null,
    media_type:mediaUrl.trim()?mediaType:null,type_media:mediaUrl.trim()?mediaType:null
   });
   if(error) throw error;
   router.replace("/");router.refresh();
  }catch(error){setMessage(error instanceof Error?error.message:"Publication impossible. Réessayez.");}
  finally{setLoading(false);}
 }

 return <main style={s.page}><section style={s.panel}>
  <Link href="/" style={s.back}>← Retour au fil</Link><p style={s.eyebrow}>PARTAGEZ VOTRE MONDE</p><h1 style={s.heading}>Créer une publication</h1>
  <form onSubmit={submit} style={s.form}>
   <label style={s.label}>Votre message<textarea style={s.input} rows={6} maxLength={5000} value={content} onChange={e=>setContent(e.target.value)} placeholder="Qu’avez-vous envie de partager ?"/></label>
   <label style={s.label}>Lien d’une photo ou vidéo (facultatif)<input style={s.input} type="url" value={mediaUrl} onChange={e=>setMediaUrl(e.target.value)} placeholder="https://…"/></label>
   {mediaUrl&&<label style={s.label}>Type de média<select style={s.input} value={mediaType} onChange={e=>setMediaType(e.target.value as "image"|"video")}><option value="image">Photo</option><option value="video">Vidéo</option></select></label>}
   {message&&<p role="alert" style={s.message}>{message}</p>}
   <button disabled={loading} style={s.submit}>{loading?"Publication…":"Publier sur Sanko ↗"}</button>
  </form>
 </section></main>;
}
const s:Record<string,React.CSSProperties>={page:{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#080d0b",color:"#f5f8f6"},panel:{width:"100%",maxWidth:600,padding:32,border:"1px solid #263c32",borderRadius:22,background:"#101914"},back:{color:"#45d99b",textDecoration:"none"},eyebrow:{marginTop:30,color:"#36df99",fontSize:11,fontWeight:800,letterSpacing:2},heading:{fontSize:32,margin:"10px 0 24px"},form:{display:"grid",gap:18},label:{display:"grid",gap:8,color:"#dce5df",fontSize:13,fontWeight:650},input:{width:"100%",boxSizing:"border-box",border:"1px solid #2b4035",borderRadius:12,padding:14,background:"#0a110d",color:"#fff",fontSize:15},message:{color:"#ffc77d",fontSize:13},submit:{border:0,borderRadius:12,padding:15,background:"#20d58a",color:"#062014",fontWeight:850,fontSize:15,cursor:"pointer"}};
