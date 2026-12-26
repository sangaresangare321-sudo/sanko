import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MessagesInbox from "@/components/MessagesInbox";

type Profile = {
  id: string; username: string | null; full_name: string | null; nom: string | null;
  prenom: string | null; avatar_url: string | null; photo: string | null;
};
type DirectMessage = {
  id: string; expediteur_id: string | null; destinataire_id: string; texte: string; created_at: string;
};

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ to?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const [{ data: profilesData }, { data: messagesData }] = await Promise.all([
    supabase.rpc("get_visible_profiles"),
    supabase.from("messages")
      .select("id,expediteur_id,destinataire_id,texte,created_at")
      .or(`expediteur_id.eq.${user.id},destinataire_id.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .limit(300),
  ]);
  const profiles = ((profilesData ?? []) as Profile[]).filter(profile => profile.id !== user.id);
  const messages = (messagesData ?? []) as DirectMessage[];
  return <MessagesInbox currentUserId={user.id} profiles={profiles} initialMessages={messages} initialSelectedId={params.to ?? ""} />;
}
