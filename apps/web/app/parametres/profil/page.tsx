"use client";

import Link from "next/link";
import { FormEvent,useEffect,useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function EditProfilePage() {
  const router=useRouter();
  const [fullName,setFullName]=useState("");
  const [username,setUsername]=useState("");
  const [bio,setBio]=useState("");
  const [city,setCity]=useState("");
  const [avatarFile,setAvatarFile]=useState<File|null>(null);
  const [message,setMessage]=useState("");
  const [loading,setLoading]=useState(false);

  useEffect(()=>{(async()=>{
    const supabase=createClient();
    const {data:{user}}=await supabase.auth.getUser();
    if(!user){router.replace("/connexion");return;}
    const {data}=await supabase.from("profiles").select("full_name,username,bio,ville").eq("id",user.id).maybeSingle();
    if(data){setFullName(data.full_name||"");setUsername(data.username||"");setBio(data.bio||"");setCity(data.ville||"");}
  })();},[router]);

  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setLoading(true);setMessage("");
    try{
      const supabase=createClient();
      const {data:{user}}=await supabase.auth.getUser();
      if(!user) throw new Error("Vous devez être connecté.");
      const cleanUsername=username.trim().toLowerCase();
      if(!/^[a-z0-9._]{3,30}$/.test(cleanUsername)) throw new Error("Nom d’utilisateur invalide : 3 à 30 lettres, chiffres, points ou soulignements.");
      let photoPath: string | null = null;
      if(avatarFile){
        const allowed = new Set(["image/jpeg","image/png","image/webp"]);
        if(!allowed.has(avatarFile.type)) throw new Error("La photo doit être au format JPG, PNG ou WebP.");
        if(avatarFile.size > 10 * 1024 * 1024) throw new Error("La photo dépasse la limite de 10 Mo.");
        const extension = avatarFile.type.split("/")[1].replace("jpeg","jpg");
        photoPath = `${user.id}/profiles/${crypto.randomUUID()}.${extension}`;
        const {error:uploadError}=await supabase.storage.from("media").upload(photoPath,avatarFile,{cacheControl:"3600",contentType:avatarFile.type,upsert:false});
        if(uploadError) throw uploadError;
      }
      const update = {full_name:fullName.trim(),username:cleanUsername,bio:bio.trim(),ville:city.trim(),...(photoPath?{photo:photoPath,avatar_url:photoPath}:{})};
      const {error}=await supabase.from("profiles").update(update).eq("id",user.id);
      if(error) throw error;
      setMessage("Votre profil a été mis à jour.");
      router.refresh();
    }catch(error){setMessage(error instanceof Error?error.message:"Mise à jour impossible.");}
    finally{setLoading(false);}
  }

  return <main style={s.page}><section style={s.panel}>
    <Link href="/" style={s.back}>← Retour à SANNESS</Link><p style={s.eyebrow}>VOTRE IDENTITÉ</p><h1 style={s.heading}>Modifier mon profil</h1>
    <form onSubmit={save} style={s.form}>
      <label style={s.label}>Photo de profil (JPG, PNG ou WebP · 10 Mo maximum)<input style={s.input} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setAvatarFile(e.target.files?.[0]??null)}/>{avatarFile&&<small style={{color:"#84958b"}}>{avatarFile.name}</small>}</label>
      <label style={s.label}>Nom complet<input style={s.input} value={fullName} onChange={e=>setFullName(e.target.value)} maxLength={80}/></label>
      <label style={s.label}>Nom d’utilisateur<input style={s.input} value={username} onChange={e=>setUsername(e.target.value)} minLength={3} maxLength={30}/></label>
      <label style={s.label}>Ville<input style={s.input} value={city} onChange={e=>setCity(e.target.value)} maxLength={80}/></label>
      <label style={s.label}>Biographie<textarea style={s.input} value={bio} onChange={e=>setBio(e.target.value)} rows={4} maxLength={300}/></label>
      {message&&<p role="status" style={s.message}>{message}</p>}
      <button disabled={loading} style={s.submit}>{loading?"Enregistrement…":"Enregistrer"}</button>
    </form>
  </section></main>;
}
const s:Record<string,React.CSSProperties>={page:{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#080d0b",color:"#f5f8f6"},panel:{width:"100%",maxWidth:540,padding:32,border:"1px solid #263c32",borderRadius:22,background:"#101914"},back:{color:"#45d99b",textDecoration:"none"},eyebrow:{marginTop:30,color:"#36df99",fontSize:11,fontWeight:800,letterSpacing:2},heading:{fontSize:32,margin:"10px 0 24px"},form:{display:"grid",gap:16},label:{display:"grid",gap:8,color:"#dce5df",fontSize:13,fontWeight:650},input:{width:"100%",boxSizing:"border-box",border:"1px solid #2b4035",borderRadius:12,padding:13,background:"#0a110d",color:"#fff",fontSize:15},message:{color:"#45d99b",fontSize:13},submit:{border:0,borderRadius:12,padding:14,background:"#20d58a",color:"#062014",fontWeight:850,cursor:"pointer"}};
