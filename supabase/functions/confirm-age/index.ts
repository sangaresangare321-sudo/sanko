import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://sanness.sangaresangare321-sudo.workers.dev",
  "https://sangaresangare321-sudo.github.io",
]);

function json(body: unknown, status = 200, origin = "") {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  if (origin && allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return new Response(JSON.stringify(body), { status, headers });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (origin && !allowedOrigins.has(origin)) return json({ error: "Origine non autorisée." }, 403);
  if (req.method === "OPTIONS") return new Response("ok", {
    headers: {
      "Access-Control-Allow-Origin": origin || "https://sanness.sangaresangare321-sudo.workers.dev",
      "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
      "Cache-Control": "no-store",
    },
  });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405, origin);

  const authorization = req.headers.get("Authorization") || "";
  const accessToken = authorization.replace(/^Bearer\s+/i, "");
  if (!accessToken || accessToken === authorization) return json({ error: "Connexion requise." }, 401, origin);

  let body: { confirm?: boolean };
  try {
    const raw = await req.text();
    if (raw.length > 1024) return json({ error: "Requête trop volumineuse." }, 413, origin);
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Requête invalide." }, 400, origin);
  }
  if (body.confirm !== true) return json({ error: "Confirmation explicite requise." }, 400, origin);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Service temporairement indisponible." }, 503, origin);

  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(accessToken);
  if (authError || !authData.user) return json({ error: "Session invalide ou expirée." }, 401, origin);

  const currentMetadata = authData.user.app_metadata || {};
  if (currentMetadata.age_confirmed === true) return json({ success: true }, 200, origin);

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const nextMetadata = {
    ...currentMetadata,
    age_confirmed: true,
    age_confirmed_at: new Date().toISOString(),
  };
  const { error } = await admin.auth.admin.updateUserById(authData.user.id, {
    app_metadata: nextMetadata,
  });
  if (error) {
    console.error("confirm-age failed:", error.message);
    return json({ error: "La confirmation n’a pas pu être enregistrée. Réessaie plus tard." }, 500, origin);
  }
  return json({ success: true }, 200, origin);
});
