import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://sangaresangare321-sudo.github.io",
  "https://sanness.sangaresangare321-sudo.workers.dev",
]);

function response(body: unknown, status = 200, origin = "") {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
    "Cache-Control": "no-store",
  };
  if (allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return new Response(JSON.stringify(body), { status, headers });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (!allowedOrigins.has(origin)) return new Response("Forbidden", {
    status: 403,
    headers: { "Cache-Control": "no-store", "Vary": "Origin" },
  });

  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Headers": "content-type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Vary": "Origin",
        "Cache-Control": "no-store",
      },
    });
  }
  if (req.method !== "POST") return response({ error: "Méthode non autorisée." }, 405, origin);
  if (!(req.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return response({ error: "Format de requête invalide." }, 415, origin);
  }

  let parsed: unknown;
  try {
    const raw = await req.text();
    if (raw.length > 8192) return response({ error: "Requête trop volumineuse." }, 413, origin);
    parsed = JSON.parse(raw);
  } catch {
    return response({ error: "Requête invalide." }, 400, origin);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return response({ error: "Requête invalide." }, 400, origin);
  }
  const body = parsed as Record<string, unknown>;

  if (typeof body.website === "string" && body.website.trim()) {
    return response({ success: true }, 202, origin);
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const username = typeof body.username === "string" ? body.username.trim().slice(0, 80) : "";
  const details = typeof body.details === "string" ? body.details.trim().slice(0, 1000) : "";
  if (body.confirm !== true || email.length < 5 || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response({ error: "Vérifie l’adresse e-mail et confirme ta demande." }, 400, origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    return response({ error: "Le service de demande est temporairement indisponible." }, 503, origin);
  }

  try {
    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await admin.rpc("submit_account_deletion_request", {
      p_email: email,
      p_username: username,
      p_details: details,
    });
    // The RPC deliberately returns the same result for new, duplicate and rate-limited requests.
    if (error?.code === "23505") return response({ success: true }, 202, origin);
    if (error) throw error;
    return response({ success: true }, 202, origin);
  } catch (error) {
    console.error("Account deletion request could not be recorded:", error instanceof Error ? error.message : "unknown");
    return response({ error: "La demande n’a pas pu être enregistrée. Réessaie plus tard ou contacte le support SANNESS." }, 500, origin);
  }
});
