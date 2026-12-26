import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NotificationsPanel from "@/components/NotificationsPanel";

type Notification = { id:string; acteur_id:string|null; texte:string; lu:boolean; created_at:string };
type Actor = { id:string; username:string|null; full_name:string|null; nom:string|null; prenom:string|null };

export default async function NotificationsPage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/connexion");
  const [{data:notifications},{data:profiles}]=await Promise.all([
    supabase.from("notifications").select("id,acteur_id,texte,lu,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(100),
    supabase.rpc("get_visible_profiles"),
  ]);
  return <NotificationsPanel initialNotifications={(notifications??[]) as Notification[]} actors={(profiles ?? []) as Actor[]} />;
}
