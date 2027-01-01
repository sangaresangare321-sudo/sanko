import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ReportButton from "@/components/ReportButton";
import MediaAttachment from "@/components/MediaAttachment";

export const metadata: Metadata = {
  title: "SANNESS Vidéos — Découvrir et partager des vidéos",
  description: "Regardez les vidéos partagées par la communauté SANNESS et découvrez de nouveaux contenus sur le réseau social.",
  alternates: { canonical: "/videos" },
  openGraph: { type: "website", title: "SANNESS Vidéos — Découvrir et partager", description: "Les vidéos partagées par la communauté du réseau social SANNESS.", url: "/videos", siteName: "SANNESS" },
  twitter: { card: "summary", title: "SANNESS Vidéos", description: "Découvrez les vidéos partagées sur SANNESS." },
};

type VideoPost = {
  id: string; author_id: string | null; user_id: string | null;
  content: string | null; texte: string | null; media_url: string | null;
  media: string | null; created_at: string; likes: number | null;
};
type Profile = { id: string; username: string | null; full_name: string | null; nom: string | null; prenom: string | null; };

function nameOf(profile?: Profile) {
  return profile?.full_name?.trim() || [profile?.prenom, profile?.nom].filter(Boolean).join(" ") || profile?.username || "Membre SANNESS";
}

export default async function VideosPage() {
  const supabase = await createClient();
  const [{ data: { user } }, { data: postsData }, { data: profilesData }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("posts")
      .select("id,author_id,user_id,content,texte,media_url,media,created_at,likes")
      .or("media_type.eq.video,type_media.eq.video")
      .order("created_at", { ascending: false })
      .limit(60),
    supabase.rpc("get_visible_profiles"),
  ]);
  const autoplayResult = user ? await supabase.from("user_preferences").select("autoplay_videos").eq("user_id",user.id).maybeSingle() : {data:null};
  const autoplayVideos = autoplayResult.data?.autoplay_videos ?? true;
  const posts = (postsData ?? []) as VideoPost[];
  const profiles = (profilesData ?? []) as Profile[];
  const byId = new Map(profiles.map(profile => [profile.id, profile]));

  return <main style={s.page}>
    <div style={s.wrap}>
      <header style={s.hero}><span style={s.eyebrow}>SANNESS · VIDÉOS</span><h1>Les histoires en mouvement.</h1><p>Découvre les vidéos partagées par la communauté SANNESS.</p></header>
      {posts.length === 0 ? <section style={s.empty}><div style={{fontSize:42}}>▶</div><h2>Le fil vidéo commence ici</h2><p>Les vidéos publiées sur SANNESS apparaîtront dans cet espace.</p><Link href={user ? "/publier" : "/connexion"} style={s.button}> {user ? "Partager une vidéo" : "Rejoindre SANNESS"} </Link></section> :
        <section style={s.grid}>{posts.map(post => {
          const authorId = post.author_id || post.user_id || "";
          const author = byId.get(authorId);
          const media = post.media_url || post.media || "";
          return <article key={post.id} style={s.card}>
            <MediaAttachment path={media} mediaType="video" alt="Vidéo publiée sur SANNESS" autoPlay={autoplayVideos} style={s.video} />
            <div style={s.cardBody}><div style={s.author}><span style={s.avatar}>{nameOf(author).slice(0,1).toUpperCase()}</span><div><b>{nameOf(author)}</b><small>{author?.username ? "@"+author.username+" · " : ""}{new Date(post.created_at).toLocaleDateString("fr-FR")}</small></div></div>
              { (post.content || post.texte) && <p style={s.caption}>{post.content || post.texte}</p> }
              <div style={s.footer}><span>♥ {post.likes ?? 0}</span><Link href={"/#post-"+post.id}>Voir la publication →</Link><ReportButton targetId={post.id} targetType="post" currentUserId={user?.id ?? null} /></div>
            </div>
          </article>;
        })}</section>}
      <footer style={s.foot}>SANNESS · Le monde se connecte.</footer>
    </div>
  </main>;
}

const s: Record<string, React.CSSProperties> = {
  page:{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:"26px 18px"},
  wrap:{maxWidth:1080,margin:"0 auto"},
  nav:{display:"flex",gap:18,flexWrap:"wrap",fontSize:13,color:"#42d995"},
  hero:{padding:"50px 0 30px"},
  eyebrow:{color:"#42d995",fontSize:11,fontWeight:800,letterSpacing:2},
  heroTitle:{fontSize:40},
  empty:{textAlign:"center",padding:"70px 20px",border:"1px solid #263c32",borderRadius:20,background:"#101914"},
  button:{display:"inline-block",marginTop:12,padding:"12px 18px",borderRadius:10,background:"#20d58a",color:"#062014",fontWeight:800},
  grid:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,320px),1fr))",gap:18},
  card:{overflow:"hidden",border:"1px solid #263c32",borderRadius:18,background:"#101914"},
  video:{width:"100%",aspectRatio:"9 / 16",maxHeight:560,background:"#050807",objectFit:"contain"},
  cardBody:{padding:16},
  author:{display:"flex",gap:10,alignItems:"center"},
  avatar:{width:34,height:34,borderRadius:"50%",display:"grid",placeItems:"center",background:"#24523b",color:"#a4f2c7",fontWeight:800},
  caption:{color:"#dce5df",fontSize:14,lineHeight:1.6,whiteSpace:"pre-wrap"},
  footer:{display:"flex",justifyContent:"space-between",fontSize:12,color:"#9baaa1",paddingTop:10,borderTop:"1px solid #263c32"},
  foot:{padding:"40px 0",color:"#708177",fontSize:12},
};
