import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminCockpit from "@/components/AdminCockpit";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?next=/admin");
  const { data: isAdmin, error: adminError } = await supabase.rpc("is_sanko_admin");
  if (adminError || isAdmin !== true) redirect("/");
  const [metrics, flags, audit] = await Promise.all([
    supabase.rpc("admin_dashboard_snapshot"),
    supabase.rpc("admin_list_feature_flags"),
    supabase.rpc("admin_get_audit"),
  ]);
  return <AdminCockpit
    initialMetrics={metrics.data ?? {}}
    initialFlags={flags.data ?? []}
    initialAudit={audit.data ?? []}
  />;
}
