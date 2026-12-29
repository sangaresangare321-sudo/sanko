import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import FounderRevenuePanel from "@/components/FounderRevenuePanel";

export const dynamic = "force-dynamic";

export default async function FounderRevenuePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?next=/admin/revenus");
  const { data: isAdmin, error: adminError } = await supabase.rpc("is_sanko_admin");
  if (adminError || isAdmin !== true) redirect("/");
  const { data, error } = await supabase.rpc("founder_wallet_snapshot");
  return <FounderRevenuePanel initialSnapshot={error ? null : (data ?? null)} />;
}
