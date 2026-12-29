import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigin = "https://sangaresangare321-sudo.github.io";

function response(body: unknown, status = 200, origin = allowedOrigin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
      "Cache-Control": "no-store",
    },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (origin !== allowedOrigin) return new Response("Forbidden", { status: 403 });
  if (req.method === "OPTIONS") return new Response("ok", {
    headers: {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Headers": "content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    },
  });
  if (req.method !== "POST") return response({ error: "Méthode non autorisée." }, 405);
  try {
    const body = await req.json();
    if (typeof body.website === "string" && body.website.trim()) {
      return response({ success: true }, 200);
    }
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const username = typeof body.username === "string" ? body.username.trim().slice(0, 80) : "";
    const details = typeof body.details === "string" ? body.details.trim().slice(0, 1000) : "";
    const confirmed = body.confirm === true;
    if (!confirmed || email.length < 5 || email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return response({ error: "Vérifie l’adresse e-mail et confirme ta demande." }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) {
      return response({ error: "Le service de demande est temporairement indisponible." }, 503);
    }
    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: recent, error: recentError } = await admin
      .from("account_deletion_requests")
      .select("id")
      .eq("email", email)
      .in("status", ["pending", "reviewing"])
      .gte("created_at", since)
      .limit(1);
    if (recentError) throw recentError;
    if (recent && recent.length) {
      return response({ success: true }, 202);
    }

    const { error } = await admin
      .from("account_deletion_requests")
      .insert({ email, username, details });
    // A concurrent request may win the unique partial index after our read check.
    // Treat that race exactly like an already-pending request to avoid enumeration.
    if (error?.code === "23505") return response({ success: true }, 202);
    if (error) throw error;
    // Identical success response for new and already-pending requests.
    return response({ success: true }, 202);
  } catch {
    console.error("Account deletion request could not be recorded.");
    return response({ error: "La demande n’a pas pu être enregistrée. Réessaie plus tard ou contacte le support SANKO." }, 500);
  }
});
