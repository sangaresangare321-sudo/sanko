import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import NotificationsPanel from "@/components/NotificationsPanel";
type Notification={id:string;acteur_id:string|null;texte:string;lu:boolean;created_at:string};
type Actor={id:string;username:string|null;full_name:string|null;nom:string|null;prenom:string|null};
const defaults={notify_messages:true,notify_comments:true,notify_mentions:true,notify_likes:true,notify_follows:true};
export default async function NotificationsPage(){const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/connexion");const [{data:n},{data:p},{data:prefs}]=await Promise.all([db.from("notifications").select("id,acteur_id,texte,lu,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(100),db.rpc("get_visible_profiles"),db.from("user_preferences").select("notify_messages,notify_comments,notify_mentions,notify_likes,notify_follows").eq("user_id",user.id).maybeSingle()]);return <NotificationsPanel initialNotifications={(n||[]) as Notification[]} actors={(p||[]) as Actor[]} initialPreferences={{...defaults,...(prefs||{})}}/>;}
