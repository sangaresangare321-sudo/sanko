import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CommunitiesHub from "@/components/CommunitiesHub";

type Community = { id: string; nom: string | null; description: string | null; createur: string | null; moderation_hidden_at?: string | null };
type GroupMessage = { id: string; group_id: string; sender_id: string; texte: string; created_at: string; moderation_hidden_at?: string | null };
type Member = { id: string; full_name: string | null; username: string | null; nom: string | null; prenom: string | null };

export default async function CommunitiesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const [{ data: groupsData }, { data: membersData }] = await Promise.all([
    supabase.from("groupes").select("id,nom,description,createur,moderation_hidden_at").is("moderation_hidden_at", null).order("nom", { ascending: true }),
    supabase.rpc("get_visible_profiles"),
  ]);
  const groups = (groupsData ?? []) as Community[];
  const groupIds = groups.map(group => group.id);
  const messagesData = groupIds.length ? await supabase.from("group_messages")
    .select("id,group_id,sender_id,texte,created_at,moderation_hidden_at").is("moderation_hidden_at", null).in("group_id", groupIds)
    .order("created_at", { ascending: true }).limit(500) : { data: [], error: null };
  const messages = (messagesData.data ?? []) as GroupMessage[];
  const members = ((membersData ?? []) as Member[]).map(member => ({ id: member.id, full_name: member.full_name, username: member.username, nom: member.nom, prenom: member.prenom }));
  return <CommunitiesHub currentUserId={user.id} initialGroups={groups} initialMessages={messages} members={members} />;
}
