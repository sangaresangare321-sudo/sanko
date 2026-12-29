"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import EmojiPicker from "@/components/EmojiPicker";

type Profile = { id: string; username: string | null; full_name: string | null; nom: string | null; prenom: string | null; ville: string | null; };
function profileName(p: Profile) { return p.full_name?.trim() || [p.prenom, p.nom].filter(Boolean).join(" ") || p.username || "Membre SANNESS"; }

export default function PostComposer({ ownName }: { ownName: string }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [activeMention, setActiveMention] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  const suggestions = useMemo(() => {
    const q = activeMention.toLocaleLowerCase("fr");
    if (!q) return [];
    return profiles.filter(p => Boolean(p.username) && [p.username || "", profileName(p), p.ville || ""].join(" ").toLocaleLowerCase("fr").includes(q)).slice(0, 6);
  }, [activeMention, profiles]);

  useEffect(() => {
    let cancelled = false;
    const term = activeMention.trim();
    if (!term) {
      setProfiles([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const supabase = createClient();
    void (async () => {
      try {
        const { data, error } = await supabase.rpc("search_visible_profiles", {
          search_text: term,
          result_limit: 6,
          result_offset: 0,
        });
        if (error) throw error;
        if (!cancelled) setProfiles((data || []) as Profile[]);
      } catch {
        if (!cancelled) setProfiles([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [activeMention]);

  function updateText(value: string) {
    setContent(value);
    const cursor = (document.activeElement as HTMLTextAreaElement | null)?.selectionStart ?? value.length;
    const before = value.slice(0, cursor);
    const match = before.match(/(?:^|\s)@([a-zA-Z0-9_.-]{0,30})$/);
    setActiveMention(match ? match[1] : "");
  }

  function insertMention(profile: Profile) {
    const textarea = document.getElementById("sanko-post-content") as HTMLTextAreaElement | null;
    const cursor = textarea?.selectionStart ?? content.length;
    const before = content.slice(0, cursor).replace(/(?:^|\s)@[a-zA-Z0-9_.-]{0,30}$/, (token) => token.slice(0, token.lastIndexOf("@")));
    const after = content.slice(cursor);
    const mention = profile.username ? `@${profile.username} ` : `${profileName(profile)} `;
    const next = before + mention + after;
    setContent(next);
    setActiveMention("");
    requestAnimationFrame(() => {
      const el = document.getElementById("sanko-post-content") as HTMLTextAreaElement | null;
      if (el) { el.focus(); const pos = before.length + mention.length; el.setSelectionRange(pos, pos); }
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Connectez-vous pour publier.");
      const value = content.trim();
      const link = mediaUrl.trim();
      if (!value && !link && !mediaFile) throw new Error("Ajoutez un texte, un lien ou un média.");
      if (link && !/^https:\/\//i.test(link)) throw new Error("Le lien doit commencer par https://.");
      const publishedText = [value, link].filter(Boolean).join("\n");
      let uploadedPath: string | null = null;
      let uploadedType: "image" | "video" | null = null;
      if (mediaFile) {
        const allowedTypes = new Set(["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm"]);
        if (!allowedTypes.has(mediaFile.type)) throw new Error("Format non pris en charge. Utilisez JPG, PNG, WebP, GIF, MP4 ou WebM.");
        if (mediaFile.size > 50 * 1024 * 1024) throw new Error("Le fichier dépasse la limite de 50 Mo.");
        const extension = mediaFile.type.split("/")[1].replace("jpeg","jpg");
        uploadedPath = `${user.id}/posts/${crypto.randomUUID()}.${extension}`;
        uploadedType = mediaFile.type.startsWith("video/") ? "video" : "image";
        const { error: uploadError } = await supabase.storage.from("media").upload(uploadedPath, mediaFile, {
          cacheControl: "3600", contentType: mediaFile.type, upsert: false,
        });
        if (uploadError) throw uploadError;
      }
      const { error } = await supabase.from("posts").insert({
        author_id: user.id, user_id: user.id, content: publishedText, texte: publishedText,
        media_url: uploadedPath, media: uploadedPath, media_type: uploadedType, type_media: uploadedType,
      });
      if (error) {
        if (uploadedPath) {
          const { error: cleanupError } = await supabase.storage.from("media").remove([uploadedPath]);
          if (cleanupError) {
            throw new Error("La publication a échoué et le fichier temporaire n’a pas pu être supprimé. Le stockage devra être nettoyé après vérification par un administrateur.");
          }
        }
        throw new Error("La publication n’a pas pu être enregistrée. Vérifiez votre connexion et réessayez.");
      }
      router.replace("/"); router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Publication impossible. Réessayez.");
    } finally { setBusy(false); }
  }

  return <main style={s.page}><section style={s.panel}>
    <Link href="/" style={s.back}>← Retour au fil</Link>
    <p style={s.eyebrow}>PARTAGEZ VOTRE MONDE</p><h1 style={s.heading}>Créer une publication</h1>
    <p style={s.help}>Mentionnez un profil, un compte ou un ami avec @pseudo. Pour une page ou une entreprise, ajoutez son lien public HTTPS et son nom dans votre message : le lien sera cliquable dans la publication.</p>
    <form onSubmit={submit} style={s.form}>
      <label style={s.label}>Votre message
        <div style={{display:"flex",alignItems:"center",gap:8}}><EmojiPicker onSelect={emoji => setContent(current => current + emoji)} /><span style={{color:"#9aa89f",fontSize:11}}>Insérer un emoji dans votre message</span></div>
        <textarea id="sanko-post-content" style={s.input} rows={7} maxLength={5000} value={content} onChange={e => updateText(e.target.value)} placeholder={`Qu’avez-vous envie de partager, ${ownName} ? Utilisez @ pour mentionner quelqu’un…`} />
      </label>
      {activeMention !== "" && <div style={s.suggestions} role="listbox" aria-label="Suggestions de profils">
        <b style={s.suggestionTitle}>Profils SANNESS {loading ? "· recherche…" : ""}</b>
        {suggestions.map(profile => <button type="button" role="option" aria-selected="false" key={profile.id} onClick={() => insertMention(profile)} style={s.suggestion}>
          <span><b>{profileName(profile)}</b><small>{profile.username ? "@"+profile.username : "Compte SANNESS"}{profile.ville ? " · "+profile.ville : ""}</small></span><span style={{color:"#42d995"}}>Mentionner</span>
        </button>)}
        {!loading && suggestions.length === 0 && <small style={{color:"#9aa89f"}}>Aucun profil trouvé. Vérifiez le pseudo ou partagez le lien de la page.</small>}
      </div>}
      <label style={s.label}>Photo ou vidéo (facultatif)
        <input style={s.input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" onChange={e => setMediaFile(e.target.files?.[0] ?? null)} />
        <small style={{color:"#84958b"}}>JPG, PNG, WebP, GIF, MP4 ou WebM · 50 Mo maximum{mediaFile ? ` · ${mediaFile.name}` : ""}</small>
      </label>
      <label style={s.label}>Lien externe (facultatif)
        <input style={s.input} type="url" value={mediaUrl} onChange={e => setMediaUrl(e.target.value)} placeholder="https://exemple.com/page-ou-entreprise" />
      </label>
      {mediaUrl && <a href={mediaUrl} target="_blank" rel="noopener noreferrer nofollow" style={s.preview}>↗ Ouvrir le lien partagé</a>}
      {message && <p role="alert" style={s.message}>{message}</p>}
      <button disabled={busy} style={s.submit}>{busy ? "Publication…" : "Publier sur SANNESS ↗"}</button>
    </form>
  </section></main>;
}
const s: Record<string, React.CSSProperties> = {
 page:{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#080d0b",color:"#f5f8f6"},
 panel:{width:"100%",maxWidth:640,padding:32,border:"1px solid #263c32",borderRadius:22,background:"#101914"},
 back:{color:"#45d99b",textDecoration:"none"},eyebrow:{marginTop:30,color:"#36df99",fontSize:11,fontWeight:800,letterSpacing:2},
 heading:{fontSize:32,margin:"10px 0 12px"},help:{color:"#9aa89f",fontSize:13,lineHeight:1.6,marginBottom:22},
 form:{display:"grid",gap:15},label:{display:"grid",gap:8,color:"#dce5df",fontSize:13,fontWeight:650},
 input:{width:"100%",boxSizing:"border-box",border:"1px solid #2b4035",borderRadius:12,padding:14,background:"#0a110d",color:"#fff",fontSize:15},
 suggestions:{display:"grid",gap:4,padding:12,border:"1px solid #2b4938",borderRadius:12,background:"#0a110d"},
 suggestionTitle:{fontSize:11,color:"#8fa096",padding:"3px 4px"},
 suggestion:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,textAlign:"left",padding:"10px",border:0,borderRadius:9,background:"#13231a",color:"#e9f4ec",cursor:"pointer",fontSize:12},
 preview:{color:"#42d995",fontSize:12},message:{color:"#ffc77d",fontSize:13},
 submit:{border:0,borderRadius:12,padding:15,background:"#20d58a",color:"#062014",fontWeight:850,fontSize:15,cursor:"pointer"}
};
