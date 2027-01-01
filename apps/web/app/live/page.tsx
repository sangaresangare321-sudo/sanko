import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LiveHub, { type LiveItem } from "./LiveHub";

export const metadata: Metadata = {
  title: "SANNESS LIVE",
  description: "Regarde les directs de la communauté SANNESS ou lance ton propre direct.",
};

export default async function LivePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/live");

  const { data } = await supabase
    .from("lives")
    .select("id,host_id,title,room_name,status,started_at")
    .eq("status", "live")
    .order("started_at", { ascending: false })
    .limit(50);

  const lives = (data ?? []) as LiveItem[];
  const hostIds = [...new Set(lives.map((live) => live.host_id))];
  const { data: profiles } = hostIds.length
    ? await supabase.from("profiles").select("id,username,full_name,prenom,nom,photo,avatar_url").in("id", hostIds)
    : { data: [] };

  const names = new Map(
    (profiles ?? []).map((profile) => [
      profile.id,
      profile.full_name?.trim() ||
        [profile.prenom, profile.nom].filter(Boolean).join(" ") ||
        profile.username ||
        "Membre SANNESS",
    ]),
  );

  return <LiveHub initialLives={lives} hostNames={Object.fromEntries(names)} currentUserId={user.id} />;
}
