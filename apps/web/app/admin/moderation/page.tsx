import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ModerationDashboard from "@/components/ModerationDashboard";

type AdminReportRow = { report_id:string; report_table:"signalements"|"user_reports"|"content_reports"; category:string; target_id:string|null; target_user_id:string|null; reporter_id:string|null; reason:string|null; status:string; created_at:string; content_preview:string|null; author_username:string|null; author_full_name:string|null; author_created_at:string|null; author_posts_count:number|null; author_reports_count:number|null; severity_score:number|null };\n\nexport const dynamic = "force-dynamic";

export default async function ModerationPage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/connexion?next=/admin/moderation");
  const {data:isAdmin,error:adminError}=await supabase.rpc("is_sanko_admin");
  if(adminError||isAdmin!==true) redirect("/");
  const {data,error}=await supabase.rpc("admin_report_queue");
  if(error) return <main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:32}}><h1>Modération SANKO</h1><p>Impossible de charger la file de signalements : {error.message}</p></main>;
  const reports=((data??[]) as AdminReportRow[]).map((row)=>({
    id:row.report_id,table:row.report_table,category:row.category,target:row.target_id??"—",
    target_user_id:row.target_user_id??null,reporter:row.reporter_id??"—",reason:row.reason??"",
    status:row.status,created_at:row.created_at,content_preview:row.content_preview??"",
    author_username:row.author_username??"",author_full_name:row.author_full_name??"",
    author_created_at:row.author_created_at??null,author_posts_count:Number(row.author_posts_count??0),
    author_reports_count:Number(row.author_reports_count??0),severity_score:Number(row.severity_score??0)
  }));
  return <ModerationDashboard initialReports={reports}/>;
}
