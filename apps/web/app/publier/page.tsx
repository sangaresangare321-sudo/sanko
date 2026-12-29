import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PostComposer from "@/components/PostComposer";

export default async function PublishPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <main style={s.page}><section style={s.panel}><Link href="/" style={s.back}>← Retour à SANNESS</Link><h1>Connectez-vous pour publier</h1><Link href="/connexion" style={s.button}>Se connecter</Link></section></main>;
  const { data: profile } = await supabase.from("profiles").select("full_name,username,nom,prenom").eq("id", user.id).maybeSingle();
  const ownName = profile?.full_name?.trim() || [profile?.prenom, profile?.nom].filter(Boolean).join(" ") || profile?.username || "vous";
  return <PostComposer ownName={ownName} />;
}
const s: Record<string, React.CSSProperties> = {
 page:{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#080d0b",color:"#f5f8f6"},
 panel:{width:"100%",maxWidth:600,padding:32,border:"1px solid #263c32",borderRadius:22,background:"#101914"},
 back:{color:"#45d99b",textDecoration:"none"},button:{display:"inline-block",padding:12,borderRadius:10,background:"#20d58a",color:"#062014",fontWeight:800}
};
