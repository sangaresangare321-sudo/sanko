import { createClient } from "npm:@supabase/supabase-js@2";
import { AccessToken } from "npm:livekit-server-sdk@2.20.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  const authorization = req.headers.get("Authorization") || "";
  const accessToken = authorization.replace(/^Bearer\s+/i, "");
  if (!accessToken || accessToken === authorization) return json({ error: "Connexion requise." }, 401);

  const supabaseUrl = (Deno.env.get("SUPABASE_URL") || "").trim();
  const supabaseKey = (Deno.env.get("SUPABASE_ANON_KEY") || "").trim();
  const apiKey = (Deno.env.get("LIVEKIT_API_KEY") || "").trim();
  const apiSecret = (Deno.env.get("LIVEKIT_API_SECRET") || "").trim();
  const liveKitUrl = (Deno.env.get("LIVEKIT_URL") || "").trim().replace(/\/+$/, "");

  if (!apiKey || !apiSecret || !liveKitUrl) {
    return json({
      error: "Le service Live n'est pas encore configuré. Vérifie les secrets LiveKit dans Supabase.",
      code: "LIVEKIT_NOT_CONFIGURED",
    }, 503);
  }
  if (!/^wss:\/\//i.test(liveKitUrl)) {
    return json({
      error: "L'adresse LiveKit doit être l'URL sécurisée WebSocket (wss://) du projet.",
      code: "LIVEKIT_URL_INVALID",
    }, 503);
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !authData.user) return json({ error: "Session invalide." }, 401);

    const body = await req.json();
    const liveId = String(body.live_id || "");
    const role = body.role === "host" ? "host" : "viewer";
    if (!/^[0-9a-f-]{36}$/i.test(liveId)) return json({ error: "Direct introuvable." }, 400);

    const { data: live, error: liveError } = await supabase
      .from("lives")
      .select("id,host_id,room_name,status")
      .eq("id", liveId)
      .maybeSingle();

    if (liveError || !live) return json({ error: "Ce direct n'existe pas ou n'est pas accessible." }, 404);
    if (role === "host" && live.host_id !== authData.user.id) return json({ error: "Seul l'organisateur peut diffuser." }, 403);
    if (role === "viewer" && live.status !== "live") return json({ error: "Ce direct est terminé." }, 410);

    // Signer le jeton directement. Le contrôle listRooms est évité : il teste l’API d’administration et peut échouer indépendamment de la signature du jeton client.
    const tokenBuilder = new AccessToken(apiKey, apiSecret, {
      identity: authData.user.id,
      ttl: 2 * 60 * 60,
    });
    tokenBuilder.addGrant({
      roomJoin: true,
      room: live.room_name,
      canPublish: role === "host",
      canSubscribe: true,
      canPublishData: role === "host",
    });
    const token = await tokenBuilder.toJwt();

    return json({ token, url: liveKitUrl, room: live.room_name, role });
  } catch (error) {
    console.error("live-token:", error);
    return json({ error: "Impossible de préparer la connexion au direct.", code: "LIVE_TOKEN_GENERATION_FAILED" }, 500);
  }
});
