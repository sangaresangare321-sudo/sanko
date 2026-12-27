"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export default function PublishPage() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedFile) { setPreviewUrl(""); return; }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  function chooseFile(file: File | null) {
    setMessage("");
    if (!file) { setSelectedFile(null); return; }
    if (!Object.prototype.hasOwnProperty.call(ALLOWED_TYPES, file.type)) {
      setSelectedFile(null);
      setMessage("Format non accepté. Utilisez JPEG, PNG, WebP, GIF, MP4 ou WebM.");
      return;
    }
    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      setSelectedFile(null);
      setMessage("Le fichier doit peser entre 1 octet et 50 Mo.");
      return;
    }
    setSelectedFile(file);
    setMediaUrl("");
    setMediaType(file.type.startsWith("video/") ? "video" : "image");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setMessage("");
    let uploadedPath: string | null = null;
    const supabase = createClient();
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) { router.replace("/connexion"); return; }
      if (!content.trim() && !selectedFile && !mediaUrl.trim()) {
        throw new Error("Ajoutez un texte, une photo ou une vidéo.");
      }
      if (selectedFile && mediaUrl.trim()) {
        throw new Error("Choisissez un fichier ou un lien externe, pas les deux.");
      }
      if (mediaUrl.trim()) {
        const url = new URL(mediaUrl.trim());
        if (url.protocol !== "https:") throw new Error("Le lien média doit utiliser HTTPS.");
      }

      if (selectedFile) {
        const extension = ALLOWED_TYPES[selectedFile.type];
        if (!extension) throw new Error("Format de fichier non autorisé.");
        uploadedPath = `${user.id}/posts/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("media").upload(uploadedPath, selectedFile, {
          cacheControl: "3600",
          contentType: selectedFile.type,
          upsert: false,
        });
        if (uploadError) throw uploadError;
      }

      const storedMedia = uploadedPath || mediaUrl.trim() || null;
      const { error: postError } = await supabase.from("posts").insert({
        author_id: user.id,
        user_id: user.id,
        content: content.trim(),
        texte: content.trim(),
        media_url: storedMedia,
        media: storedMedia,
        media_type: storedMedia ? mediaType : null,
        type_media: storedMedia ? mediaType : null,
      });
      if (postError) {
        if (uploadedPath) {
          const { error: cleanupError } = await supabase.storage.from("media").remove([uploadedPath]);
          if (cleanupError) {
            throw new Error("La publication a échoué et le fichier temporaire n'a pas pu être supprimé automatiquement. Le stockage doit être nettoyé par un administrateur après vérification.");
          }
        }
        throw new Error("La publication n'a pas pu être enregistrée. Vérifiez votre connexion et réessayez.");
      }
      router.replace("/");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Publication impossible. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return <main style={s.page}><section style={s.panel}>
    <Link href="/" style={s.back}>← Retour au fil</Link>
    <p style={s.eyebrow}>PARTAGEZ VOTRE MONDE</p>
    <h1 style={s.heading}>Créer une publication</h1>
    <form onSubmit={submit} style={s.form}>
      <label style={s.label}>Votre message
        <textarea style={s.input} rows={6} maxLength={5000} value={content}
          onChange={event => setContent(event.target.value)} placeholder="Qu’avez-vous envie de partager ?" />
      </label>
      <label style={s.label}>Ajouter une photo ou une vidéo
        <input style={s.input} type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
          onChange={event => chooseFile(event.target.files?.[0] ?? null)} />
        <small style={s.hint}>JPEG, PNG, WebP, GIF, MP4 ou WebM · 50 Mo maximum · stockage privé SANKO</small>
      </label>
      {previewUrl && <div style={s.preview}>
        {mediaType === "video"
          ? <video src={previewUrl} controls playsInline style={s.previewMedia} />
          : <img src={previewUrl} alt="Aperçu du média sélectionné" style={s.previewMedia} />}
        <button type="button" style={s.remove} onClick={() => setSelectedFile(null)}>Retirer le fichier</button>
      </div>}
      <label style={s.label}>Ou lien HTTPS d’une photo ou vidéo (facultatif)
        <input style={s.input} type="url" value={mediaUrl} disabled={Boolean(selectedFile)}
          onChange={event => { setMediaUrl(event.target.value); if (event.target.value) setSelectedFile(null); }}
          placeholder="https://…" />
      </label>
      {(selectedFile || mediaUrl.trim()) && <label style={s.label}>Type de média
        <select style={s.input} value={mediaType} onChange={event => setMediaType(event.target.value as "image" | "video")}>
          <option value="image">Photo</option><option value="video">Vidéo</option>
        </select>
      </label>}
      {message && <p role="alert" style={s.message}>{message}</p>}
      <button disabled={loading} style={{ ...s.submit, opacity: loading ? .65 : 1 }}>
        {loading ? "Envoi sécurisé…" : "Publier sur SANKO ↗"}
      </button>
    </form>
  </section></main>;
}

const s: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#080d0b", color: "#f5f8f6" },
  panel: { width: "100%", maxWidth: 600, padding: 32, border: "1px solid #263c32", borderRadius: 22, background: "#101914" },
  back: { color: "#45d99b", textDecoration: "none" },
  eyebrow: { marginTop: 30, color: "#36df99", fontSize: 11, fontWeight: 800, letterSpacing: 2 },
  heading: { fontSize: 32, margin: "10px 0 24px" },
  form: { display: "grid", gap: 18 },
  label: { display: "grid", gap: 8, color: "#dce5df", fontSize: 13, fontWeight: 650 },
  input: { width: "100%", boxSizing: "border-box", border: "1px solid #2b4035", borderRadius: 12, padding: 14, background: "#0a110d", color: "#fff", fontSize: 15 },
  hint: { color: "#91a198", fontWeight: 450, lineHeight: 1.5 },
  preview: { display: "grid", gap: 10 },
  previewMedia: { width: "100%", maxHeight: 360, objectFit: "contain", borderRadius: 12, background: "#050807" },
  remove: { justifySelf: "start", border: "1px solid #75463b", borderRadius: 9, padding: "8px 12px", background: "#251612", color: "#ffb8a4", cursor: "pointer" },
  message: { color: "#ffc77d", fontSize: 13 },
  submit: { border: 0, borderRadius: 12, padding: 15, background: "#20d58a", color: "#062014", fontWeight: 850, fontSize: 15, cursor: "pointer" },
};
