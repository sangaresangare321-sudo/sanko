"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function PostManagement({ postId, content, mediaPath, isOwner }: {
  postId: string;
  content: string;
  mediaPath: string | null;
  isOwner: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(content);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  if (!isOwner) return null;

  async function save() {
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const next = value.trim();
      if (next.length > 5000) throw new Error("Le texte dépasse 5 000 caractères.");
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Votre session a expiré.");
      const { data, error } = await supabase.from("posts")
        .update({ content: next, texte: next })
        .eq("id", postId)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Modification refusée : publication introuvable ou accès non autorisé.");
      setEditing(false);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Modification impossible.");
    } finally { setBusy(false); }
  }

  async function remove() {
    if (busy || !window.confirm("Supprimer définitivement cette publication ? Cette action est irréversible.")) return;
    setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Votre session a expiré.");
      const { error } = await supabase.rpc("delete_own_post", { target_post_id: postId });
      if (error) throw error;
      if (mediaPath && !mediaPath.startsWith("https://") && !mediaPath.startsWith("http://")) {
        const { error: mediaError } = await supabase.storage.from("media").remove([mediaPath]);
        if (mediaError) setMessage("Publication supprimée. Le média sera à nettoyer séparément.");
      }
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Suppression impossible.");
    } finally { setBusy(false); }
  }

  const button: React.CSSProperties = { border: 0, background: "transparent", color: "#45d99b", cursor: "pointer", fontSize: 12, padding: "6px 0" };
  return <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", margin: "8px 0" }}>
    {!editing ? <>
      <button type="button" style={button} disabled={busy} onClick={() => { setValue(content); setEditing(true); }}>Modifier</button>
      <button type="button" style={{ ...button, color: "#ff9d91" }} disabled={busy} onClick={remove}>Supprimer</button>
    </> : <div style={{ width: "100%", display: "grid", gap: 8 }}>
      <textarea aria-label="Modifier le texte de la publication" value={value} maxLength={5000} rows={4} onChange={event => setValue(event.target.value)} style={{ width: "100%", boxSizing: "border-box", border: "1px solid #355344", borderRadius: 10, padding: 10, background: "#0a110d", color: "#f4f8f5" }} />
      <div style={{ display: "flex", gap: 12 }}>
        <button type="button" style={button} disabled={busy} onClick={save}>{busy ? "Enregistrement…" : "Enregistrer"}</button>
        <button type="button" style={{ ...button, color: "#9baaa1" }} disabled={busy} onClick={() => { setEditing(false); setValue(content); }}>Annuler</button>
      </div>
    </div>}
    {message && <small role="status" style={{ color: "#ffbd91" }}>{message}</small>}
  </div>;
}
