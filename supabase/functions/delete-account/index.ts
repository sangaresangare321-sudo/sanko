import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://sanness.sangaresangare321-sudo.workers.dev",
  "https://sangaresangare321-sudo.github.io",
]);

function corsHeaders(origin = "") {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
    "Cache-Control": "no-store",
  };
  if (allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(body: unknown, status = 200, origin = "") {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
  });
}

function mediaPath(value: unknown, userId: string) {
  if (typeof value !== "string" || !value || value.startsWith("data:")) return null;
  const marker = "/storage/v1/object/public/media/";
  const index = value.indexOf(marker);
  if (index >= 0) {
    try {
      return decodeURIComponent(value.slice(index + marker.length).split("?")[0]);
    } catch {
      return value.slice(index + marker.length).split("?")[0];
    }
  }
  if (value.startsWith(userId + "/")) return value;
  return null;
}

async function collectFolderFiles(admin: ReturnType<typeof createClient>, prefix: string): Promise<string[]> {
  const files: string[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await admin.storage.from("media").list(prefix, { limit: 100, offset });
    if (error) throw new Error("Lecture des médias impossible : " + error.message);
    for (const item of data || []) {
      const path = prefix + "/" + item.name;
      if (item.id) files.push(path);
      else files.push(...await collectFolderFiles(admin, path));
    }
    if (!data || data.length < 100) break;
  }
  return files;
}
async function fetchAllPosts(admin: ReturnType<typeof createClient>, userId: string) {
  const rows: Array<{id:string;media?:string|null;media_url?:string|null}> = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await admin.from("posts")
      .select("id,media,media_url")
      .or("author_id.eq." + userId + ",user_id.eq." + userId)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + 499);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < 500) break;
  }
  return rows;
}

async function fetchAllStories(admin: ReturnType<typeof createClient>, userId: string) {
  const rows: Array<{media_url?:string|null}> = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await admin.from("stories")
      .select("media_url").eq("author_id", userId)
      .order("created_at", { ascending: true })
      .range(from, from + 499);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < 500) break;
  }
  return rows;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  if (origin && !allowedOrigins.has(origin)) return json({ error: "Origine non autorisée." }, 403);
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(origin) });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405, origin);

  const authorization = req.headers.get("Authorization") || "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) return json({ error: "Connexion requise." }, 401, origin);
  const accessToken = tokenMatch[1].trim();

  let parsed: unknown;
  try {
    const raw = await req.text();
    if (raw.length > 1024) return json({ error: "Requête trop volumineuse." }, 413, origin);
    parsed = JSON.parse(raw);
  } catch {
    return json({ error: "Requête invalide." }, 400, origin);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return json({ error: "Requête invalide." }, 400, origin);
  }
  const body = parsed as { confirm?: string };
  if (body.confirm !== "DELETE_MY_ACCOUNT") {
    return json({ error: "Confirmation explicite requise." }, 400, origin);
  }

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) {
    return json({ error: "Configuration serveur incomplète." }, 500, origin);
  }

  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(accessToken);
  if (authError || !authData.user) return json({ error: "Session invalide ou expirée." }, 401, origin);
  const userId = authData.user.id;

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const [posts, stories, profileResult] = await Promise.all([
      fetchAllPosts(admin, userId),
      fetchAllStories(admin, userId),
      admin.from("profiles").select("photo,couverture").eq("id", userId).maybeSingle(),
    ]);
    if (profileResult.error) throw profileResult.error;

    const postIds = posts.map((p) => p.id);
    const mediaPaths = new Set<string>([userId + "/"]);
    for (const post of posts) {
      for (const value of [post.media, post.media_url]) {
        const path = mediaPath(value, userId);
        if (path) mediaPaths.add(path);
      }
    }
    for (const story of stories) {
      const path = mediaPath(story.media_url, userId);
      if (path) mediaPaths.add(path);
    }
    for (const value of [profileResult.data?.photo, profileResult.data?.couverture]) {
      const path = mediaPath(value, userId);
      if (path) mediaPaths.add(path);
    }

    const ownedFiles = await collectFolderFiles(admin, userId);
    for (const path of ownedFiles) mediaPaths.add(path);
    mediaPaths.delete(userId + "/");

    const paths = [...mediaPaths];
    for (let i = 0; i < paths.length; i += 100) {
      const { error } = await admin.storage.from("media").remove(paths.slice(i, i + 100));
      if (error) throw new Error("Suppression des médias impossible : " + error.message);
    }

    const remove = async (table: string, filter: string) => {
      const { error } = await admin.from(table).delete().or(filter);
      if (error) throw new Error("Suppression " + table + " impossible : " + error.message);
    };
    const removeOwned = async (table: string, column: string) => {
      const { error } = await admin.from(table).delete().eq(column, userId);
      if (error) throw new Error("Suppression " + table + " impossible : " + error.message);
    };

    await remove("messages", "expediteur_id.eq." + userId + ",destinataire_id.eq." + userId);
    await remove("notifications", "user_id.eq." + userId + ",acteur_id.eq." + userId);
    await removeOwned("likes", "user_id");
    await removeOwned("commentaires", "user_id");
    await removeOwned("comments", "user_id");
    await removeOwned("signalements", "user_id");
    await remove("amis", "user_id.eq." + userId + ",ami_id.eq." + userId);
    await remove("friends", "user_id.eq." + userId + ",ami_id.eq." + userId);
    await remove("bloques", "user_id.eq." + userId + ",bloque_id.eq." + userId);
    await remove("blocages", "user_id.eq." + userId + ",bloque_id.eq." + userId);
    await remove("follows", "follower_id.eq." + userId + ",following_id.eq." + userId);

    if (postIds.length) {
      for (let i = 0; i < postIds.length; i += 100) {
        const ids = postIds.slice(i, i + 100);
        const { error: commentsError } = await admin.from("commentaires").delete().in("post_id", ids);
        if (commentsError) throw new Error("Suppression des commentaires impossible : " + commentsError.message);
        const { error: legacyCommentsError } = await admin.from("comments").delete().in("post_id", ids);
        if (legacyCommentsError) throw new Error("Suppression des anciens commentaires impossible : " + legacyCommentsError.message);
        const { error: likesError } = await admin.from("likes").delete().in("post_id", ids);
        if (likesError) throw new Error("Suppression des réactions impossible : " + likesError.message);
        const { error: reportsError } = await admin.from("signalements").delete().in("post_id", ids);
        if (reportsError) throw new Error("Suppression des signalements impossible : " + reportsError.message);
        const { error: postsError } = await admin.from("posts").delete().in("id", ids);
        if (postsError) throw new Error("Suppression des publications impossible : " + postsError.message);
      }
    }

    await removeOwned("stories", "author_id");
    await removeOwned("story_views", "viewer_id");
    await removeOwned("saved_posts", "user_id");
    await removeOwned("live_comments", "user_id");
    await removeOwned("lives", "host_id");
    await removeOwned("groupes", "createur");
    await removeOwned("audit_logs", "user_id");

    // Private founder wallet tables are not exposed through PostgREST.
    // This server-only RPC removes the user's wallet records before auth deletion.
    const { error: privateDataError } = await admin.rpc("delete_private_user_data", { p_user_id: userId });
    if (privateDataError) throw new Error("Suppression des données privées impossible : " + privateDataError.message);

    // Keep the profile intact until every dependent cleanup step succeeds.
    // A failed attempt can then be retried by the still-authenticated owner.
    const { error: profileError } = await admin.from("profiles").delete().eq("id", userId);
    if (profileError) throw new Error("profile cleanup failed");

    const { error: deleteUserError } = await admin.auth.admin.deleteUser(userId);
    if (deleteUserError) throw new Error("auth deletion failed");

    return json({ success: true, message: "Compte, données associées et médias supprimés." }, 200, origin);
  } catch (error) {
    console.error("delete-account failed", error instanceof Error ? error.message : "unknown");
    return json({ error: "Une étape de la suppression a échoué. Réessaie ou contacte le support SANNESS." }, 500, origin);
  }
});