import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PreferencesSettings from "@/components/PreferencesSettings";

export default async function PreferencesPage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/connexion");
  return <PreferencesSettings />;
}
