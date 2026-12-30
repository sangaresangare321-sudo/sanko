import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import RichText from "@/components/RichText";

type Post = {
  id: string; author_id: string | null; user_id: string | null;
  content: string | null; texte: string | null; media_url: string | null;
  media: string | null; media_type: string | null; type_media: string | null;
  created_at: string; auteur: string | null; nom: string | null;
};
type Profile = {
  id: string; username: string | null; full_name: string | null;
  nom: string | null; prenom: string | null; avatar_url: string | null; photo: string | null;
};
const baseUrl = "https://sanness.sangaresangare321-sudo.workers.dev";

async function getPost(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts")
    .select("id,author_id,user_id,content,texte,media_url,media,media_type,type_media,created_at,auteur,nom")
    .eq("id", id).maybeSingle();
  if (error || !data) return null;
  const post = data as Post;
  const authorId = post.author_id || post.user_id;
  const { data: profiles } = await supabase.rpc("get_visible_profiles");
  const profile = ((profiles ?? []) as Profile[]).find(item => item.id === authorId);
  const authorName = profile?.full_name?.trim()
    || [profile?.prenom, profile?.nom].filter(Boolean).join(" ")
    || profile?.username || post.auteur || post.nom || "Membre SANNESS";
  return { post, authorName, avatar: profile?.avatar_url || profile?.photo || null };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const result = await getPost(id);
  if (!result) return { title: "Publication introuvable — SANNESS" };
  const { post, authorName } = result;
  const content = (post.content || post.texte || "").replace(/\s+/g, " ").trim();
  const title = content ? `${authorName} sur SANNESS` : `Publication de ${authorName} sur SANNESS`;
  const description = content.slice(0, 180) || "Découvrez cette publication sur SANNESS, le réseau social qui rapproche le monde.";
  const mediaUrl = post.media_url || post.media;
  const isImage = mediaUrl && (post.media_type || post.type_media) !== "video";
  const url = `${baseUrl}/publication/${encodeURIComponent(id)}`;
  return {
    title, description, alternates: { canonical: url },
    openGraph: {
      type: "article", siteName: "SANNESS", title, description, url,
      ...(isImage ? { images: [{ url: mediaUrl!, alt: `Publication de ${authorName} sur SANNESS` }] } : {}),
    },
    twitter: {
      card: isImage ? "summary_large_image" : "summary",
      title, description,
      ...(isImage ? { images: [mediaUrl!] } : {}),
    },
  };
}

export default async function PublicPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getPost(id);
  if (!result) notFound();
  const { post, authorName, avatar } = result;
  const text = post.content || post.texte || "";
  const mediaUrl = post.media_url || post.media;
  const mediaType = post.media_type || post.type_media;
  return <main style={{ minHeight: "100vh", background: "#080d0b", color: "#f4f8f5", padding: "28px 18px" }}>
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <Link href="/" style={{ color: "#42d995", textDecoration: "none", fontWeight: 800 }}>SANNESS</Link>
      <article style={{ marginTop: 24, padding: 22, border: "1px solid #263c32", borderRadius: 20, background: "#101914" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <div style={{ width: 46, height: 46, borderRadius: "50%", overflow: "hidden", background: "#1b3d2d", display: "grid", placeItems: "center", color: "#42d995", fontWeight: 900 }}>
            {avatar ? <img src={avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : authorName.slice(0, 1).toUpperCase()}
          </div>
          <div><b>{authorName}</b><div style={{ color: "#91a198", fontSize: 12 }}>{new Date(post.created_at).toLocaleString("fr-FR")}</div></div>
        </div>
        {text && <div style={{ lineHeight: 1.7, overflowWrap: "anywhere" }}><RichText text={text} /></div>}
        {mediaUrl && (mediaType === "video"
          ? <video controls playsInline src={mediaUrl} style={{ width: "100%", maxHeight: 560, marginTop: 16, borderRadius: 14 }} />
          : <img src={mediaUrl} alt={`Publication de ${authorName}`} style={{ width: "100%", maxHeight: 560, objectFit: "contain", marginTop: 16, borderRadius: 14 }} />)}
      </article>
      <section style={{ marginTop: 18, padding: 22, borderRadius: 18, background: "#10251b", border: "1px solid #24543b" }}>
        <h1 style={{ margin: "0 0 8px", fontSize: 22 }}>Rejoignez la conversation sur SANNESS</h1>
        <p style={{ color: "#b8c9bf", lineHeight: 1.6 }}>Découvrez des publications, partagez vos idées et connectez-vous avec votre communauté.</p>
        <Link href="/inscription" style={{ display: "inline-block", padding: "11px 16px", borderRadius: 10, background: "#20d58a", color: "#062014", fontWeight: 900, textDecoration: "none" }}>Créer un compte</Link>
      </section>
    </div>
  </main>;
}
