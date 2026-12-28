import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ModerationDashboard from "@/components/ModerationDashboard";

type RawReport={id:string;reason?:string;raison?:string;status:string;created_at:string;reporter_id?:string;user_id?:string;reported_user_id?:string|null;post_id?:string;content_type?:string;content_id?:string};

export const dynamic = "force-dynamic";

export default async function ModerationPage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/connexion?next=/admin/moderation");
  const {data:isAdmin,error:adminError}=await supabase.rpc("is_sanko_admin");
  if(adminError||isAdmin!==true) redirect("/");
  const [posts,users,content]=await Promise.all([
    supabase.from("signalements").select("id,post_id,user_id,raison,status,created_at").order("created_at",{ascending:false}).limit(200),
    supabase.from("user_reports").select("id,reporter_id,reported_user_id,reason,status,created_at").order("created_at",{ascending:false}).limit(200),
    supabase.from("content_reports").select("id,reporter_id,reported_user_id,content_type,content_id,reason,status,created_at").order("created_at",{ascending:false}).limit(200),
  ]);
  const reports=[
    ...((posts.data??[]) as RawReport[]).map(row=>({id:row.id,table:"signalements" as const,category:"Publication",target:row.post_id??"—",reporter:row.user_id??"—",reason:row.raison??"",status:row.status,created_at:row.created_at})),
    ...((users.data??[]) as RawReport[]).map(row=>({id:row.id,table:"user_reports" as const,category:"Profil",target:row.reported_user_id??"—",reporter:row.reporter_id??"—",reason:row.reason??"",status:row.status,created_at:row.created_at})),
    ...((content.data??[]) as RawReport[]).map(row=>({id:row.id,table:"content_reports" as const,category:row.content_type??"Contenu",target:row.content_id??"—",reporter:row.reporter_id??"—",reason:row.reason??"",status:row.status,created_at:row.created_at})),
  ].sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime());
  const errors=[posts.error,users.error,content.error].filter(Boolean);
  return errors.length?<main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:32}}><h1>Modération SANKO</h1><p>Impossible de charger la file de signalements. Vérifie les droits et la connexion.</p></main>:<ModerationDashboard initialReports={reports}/>;
}
