import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LikeButton from "@/components/LikeButton";
import CommentSection from "@/components/CommentSection";
import SaveButton from "@/components/SaveButton";
import ShareButton from "@/components/ShareButton";
import CookieSettingsButton from "@/components/CookieSettingsButton";
import ReportButton from "@/components/ReportButton";
import { FeedPostControls, FeedPreferenceReset } from "@/components/FeedPostControls";
import RichText from "@/components/RichText";
import MediaAttachment from "@/components/MediaAttachment";
import PostManagement from "@/components/PostManagement";

type Profile = {
  id: string; username: string | null; full_name: string | null;
  avatar_url: string | null; bio: string | null; nom: string | null;
  prenom: string | null; photo: string | null; ville: string | null;
};
type Post = {
  id: string; author_id: string | null; user_id: string | null;
  content: string | null; texte: string | null; media_url: string | null;
  media: string | null; media_type: string | null; type_media: string | null;
  created_at: string; auteur: string | null; nom: string | null;
  avatar: string | null; likes: number | null;
};
type Story = { id: string; author_id: string; media_url: string; media_type: string; created_at: string };

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]?.toUpperCase()).join("") || "S";
}
function displayName(profile?: Profile, fallback?: string | null) {
  return profile?.full_name?.trim() || [profile?.prenom,profile?.nom].filter(Boolean).join(" ") || profile?.username || fallback || "Membre Sanko";
}
function timeAgo(value: string) {
  const seconds=Math.max(0,Math.floor((Date.now()-new Date(value).getTime())/1000));
  if(seconds<60) return "à l’instant";
  if(seconds<3600) return `il y a ${Math.floor(seconds/60)} min`;
  if(seconds<86400) return `il y a ${Math.floor(seconds/3600)} h`;
  return `il y a ${Math.floor(seconds/86400)} j`;
}

export default async function Home({ searchParams }: { searchParams: Promise<{ fil?: string; page?: string }> }) {
  const { fil = "recent", page: rawPage = "1" } = await searchParams;
  const page = Math.max(1, Number.parseInt(rawPage, 10) || 1);
  const pageSize = 20;
  const subscriptionsOnly = fil === "abonnements";
  const personalized = fil === "pour-vous";
  const supabase=await createClient();
  const [{data:{user}},storiesResult,profilesResult]=await Promise.all([
    supabase.auth.getUser(),
    supabase.from("stories").select("id,author_id,media_url,media_type,created_at").gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(30),
    supabase.rpc("get_visible_profiles"),
  ]);

  const profiles=(profilesResult.data ?? []) as Profile[];
  const byId=new Map(profiles.map(profile=>[profile.id,profile]));
  const followedResult = user
    ? await supabase.from("follows").select("following_id").eq("follower_id", user.id)
    : { data: [], error: null };
  const followedIds = new Set((followedResult.data ?? []).map((row: { following_id: string }) => row.following_id));
  const postSelection = "id,author_id,user_id,content,texte,media_url,media,media_type,type_media,created_at,auteur,nom,avatar,likes";
  const followedFilter = [...followedIds].join(",");
  const postsResult = subscriptionsOnly
    ? followedIds.size
      ? await supabase.from("posts").select(postSelection, { count: "exact" })
          .or(`author_id.in.(${followedFilter}),user_id.in.(${followedFilter})`)
          .order("created_at", { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1)
      : { data: [], error: null, count: 0 }
    : await supabase.from("posts").select(postSelection, { count: "exact" })
        .order("created_at", { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1);
  const allPosts = (postsResult.data ?? []) as Post[];
  const posts = subscriptionsOnly
    ? allPosts.filter(post => followedIds.has(post.author_id || post.user_id || ""))
    : personalized
      ? [...allPosts].sort((a,b) => {
          const aFollowed = followedIds.has(a.author_id || a.user_id || "");
          const bFollowed = followedIds.has(b.author_id || b.user_id || "");
          return Number(bFollowed) - Number(aFollowed) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        })
      : allPosts;
  const postIds=posts.map(post=>post.id);
  const [likesResult,savedResult]=await Promise.all([
    postIds.length ? supabase.from("likes").select("post_id,user_id,reaction").in("post_id",postIds) : Promise.resolve({data:[],error:null}),
    user && postIds.length ? supabase.from("saved_posts").select("post_id").eq("user_id",user.id).in("post_id",postIds) : Promise.resolve({data:[],error:null}),
  ]);
  const savedPostIds=new Set((savedResult.data ?? []).map((row:{post_id:string})=>row.post_id));
  const likes=(likesResult.data ?? []) as {post_id:string;user_id:string;reaction:string}[];
  const commentsResult=postIds.length ? await supabase.from("commentaires").select("id,post_id,user_id,texte,created_at").in("post_id",postIds).order("created_at",{ascending:true}) : {data:[],error:null};
  const comments=(commentsResult.data ?? []) as {id:string;post_id:string;user_id:string;texte:string;created_at:string}[];
  const commentIds=comments.map(comment=>comment.id);
  const commentReactionsResult=commentIds.length ? await supabase.from("comment_reactions").select("comment_id,user_id,reaction").in("comment_id",commentIds) : {data:[],error:null};
  const commentReactions=(commentReactionsResult.data ?? []) as {comment_id:string;user_id:string;reaction:string}[];
  const stories=(storiesResult.data ?? []) as Story[];
  const ownProfile=user ? await supabase.from("profiles").select("id,username,full_name,avatar_url,bio,nom,prenom,photo,ville").eq("id",user.id).maybeSingle() : {data:null};
  const me=(ownProfile.data as Profile | null) ?? (user ? byId.get(user.id) : undefined);
  const ownName=displayName(me,user?.email?.split("@")[0]);
  const {count:unreadNotifications}=user ? await supabase.from("notifications").select("id",{count:"exact",head:true}).eq("user_id",user.id).eq("lu",false) : {count:0};
  const hasNextPage = (postsResult.count ?? allPosts.length) > page * pageSize;
  const seenStoryAuthors=new Set<string>();
  const visibleStories=stories.filter(story=>{if(seenStoryAuthors.has(story.author_id)) return false;seenStoryAuthors.add(story.author_id);return true;});

  return <main className="shell">
    <aside className="sidebar">
      <Link className="brand" href="/"><span className="brand-mark">s</span><span>SANKO</span></Link>
      <div className="side-label">MENU</div>
      <nav className="nav-list">
        <a className="nav-item active" href="#feed"><span>⌂</span> Accueil</a>
        <Link className="nav-item" href="/decouvrir"><span>⌕</span> Découvrir</Link>
        <Link className="nav-item" href="/videos"><span>▶</span> SANKO Vidéos</Link>
        <Link className="nav-item" href="/marche"><span>▦</span> SANKO Marché</Link>
        {user && <Link className="nav-item" href="/messages"><span>✉</span> Messages</Link>}
        {user && <Link className="nav-item" href="/notifications"><span>♧</span> Notifications {Boolean(unreadNotifications) && <small style={{marginLeft:"auto",background:"#20d58a",color:"#062014",borderRadius:99,padding:"2px 7px",fontWeight:900}}>{unreadNotifications}</small>}</Link>}
        {user && <Link className="nav-item" href="/communautes"><span>♧</span> Communautés</Link>}
        <Link className="nav-item" href="/publier"><span>＋</span> Publier</Link>
        {user && <Link className="nav-item" href={`/profil/${me?.username || user.id}`}><span>◎</span> Mon profil</Link>}
        {user && <Link className="nav-item" href="/enregistres"><span>♡</span> Enregistrés</Link>}
        {user && <><Link className="nav-item" href="/parametres"><span>⚙</span> Paramètres</Link><Link className="nav-item" href="/securite"><span>♙</span> Sécurité du compte</Link></>}
        {!user && <Link className="nav-item" href="/inscription"><span>＋</span> Rejoindre Sanko</Link>}
      </nav>
      <div className="sidebar-bottom"><div className="avatar small">{initials(ownName)}</div><div><b>{user ? ownName : "Visiteur"}</b><small>{me?.username ? `@${me.username}` : user ? user.email : "Bienvenue sur Sanko"}</small></div><span className="more">•••</span></div>
    </aside>

    <section className="main-column" id="feed">
      <header className="topbar"><div><span className="eyebrow">YOUR WORLD, YOUR PEOPLE</span><h1>Accueil <span className="live-dot" /></h1></div><div style={{display:"flex",alignItems:"center",gap:12}}>{user ? <form action="/auth/signout" method="post"><button className="icon-button" style={{fontSize:12,width:"auto",padding:"0 12px"}}>Déconnexion</button></form> : <><Link href="/connexion" style={{color:"#dce5df",textDecoration:"none",fontSize:13,fontWeight:700}}>Connexion</Link><Link href="/inscription" style={{background:"#20d58a",color:"#062014",padding:"10px 14px",borderRadius:10,textDecoration:"none",fontSize:13,fontWeight:800}}>Créer un compte</Link></>}</div></header>
      <div className="stories-card"><div className="section-heading"><b>Stories</b><span className="feed-note">Lecture bientôt disponible</span></div><div className="stories">
        
        {visibleStories.map(story=>{const author=byId.get(story.author_id);const name=displayName(author);return <div className="story" key={story.id}><div className="story-ring"><div className="story-avatar">{initials(name)}</div></div><small>{name}</small></div>;})}
        {!user && visibleStories.length===0 && <p style={{color:"#87958c",fontSize:13}}>Connectez-vous pour partager vos stories.</p>}
      </div></div>
      <div className="composer"><div className="avatar">{initials(ownName)}</div><div className="composer-content"><p className="composer-prompt">{user ? "Quoi de neuf dans votre monde ?" : "Connectez-vous pour publier"}</p><div className="composer-actions"><span className="composer-hint">Partagez une idée, une photo ou une vidéo.</span>{user ? <Link className="post-button" href="/publier">Créer un post <span>↗</span></Link> : <Link className="post-button" href="/connexion">Se connecter <span>↗</span></Link>}</div></div></div>
      <div className="feed-heading"><div><span className="eyebrow">VOTRE ESPACE</span><h2>Votre fil</h2></div><span className="feed-note">{subscriptionsOnly ? "Publications des membres suivis" : personalized ? "Abonnements en priorité, puis publications récentes" : "Les publications les plus récentes"}</span></div>
      <nav aria-label="Choisir le fil" style={{display:"flex",gap:8,margin:"0 0 18px",flexWrap:"wrap"}}>
        <Link href="/" aria-current={!subscriptionsOnly ? "page" : undefined} style={{padding:"9px 14px",borderRadius:999,textDecoration:"none",fontSize:13,fontWeight:800,background:!subscriptionsOnly?"#20d58a":"#142019",color:!subscriptionsOnly?"#062014":"#dce5df",border:"1px solid #294235"}}>Récent</Link>
        {user && <Link href="/?fil=abonnements" aria-current={subscriptionsOnly ? "page" : undefined} style={{padding:"9px 14px",borderRadius:999,textDecoration:"none",fontSize:13,fontWeight:800,background:subscriptionsOnly?"#20d58a":"#142019",color:subscriptionsOnly?"#062014":"#dce5df",border:"1px solid #294235"}}>Abonnements</Link>}
        {user && <Link href="/?fil=pour-vous" aria-current={personalized ? "page" : undefined} style={{padding:"9px 14px",borderRadius:999,textDecoration:"none",fontSize:13,fontWeight:800,background:personalized?"#20d58a":"#142019",color:personalized?"#062014":"#dce5df",border:"1px solid #294235"}}>Pour vous</Link>}
      </nav>
      <div style={{display:"flex",justifyContent:"flex-end",marginBottom:12}}><FeedPreferenceReset /></div>
      {posts.length===0 ? <div className="post-card"><p style={{color:"#9baaa1"}}>{postsResult.error ? "Le fil n’a pas pu être chargé pour le moment." : subscriptionsOnly ? (followedResult.error ? "Vos abonnements n’ont pas pu être chargés." : "Aucune publication récente des membres suivis. Explorez SANKO pour trouver des personnes à suivre.") : "Pas encore de publication visible. Soyez le premier à partager un moment !"}</p>{subscriptionsOnly && <Link href="/decouvrir" className="post-button">Découvrir des membres ↗</Link>}</div> : posts.map(post=>{
        const authorId=post.author_id || post.user_id;
        const author=authorId ? byId.get(authorId) : undefined;
        const name=displayName(author,post.auteur || post.nom);
        const handle=author?.username ? `@${author.username}` : "";
        const location=author?.ville ? ` · ${author.ville}` : "";
        const text=post.content || post.texte || "";
        const mediaUrl=post.media_url || post.media;
        const mediaType=post.media_type || post.type_media;
        return <article className="post-card" id={`post-${post.id}`} key={post.id}>
          <div className="post-header"><div className="avatar">{initials(name)}</div><div className="post-author"><b>{name}</b><small>{handle}{location} · {timeAgo(post.created_at)}</small></div></div>
          {text && <p><RichText text={text} /></p>}
          {mediaUrl && <MediaAttachment path={mediaUrl} mediaType={mediaType} alt={`Publication de ${name}`} className="post-image" />}
          <PostManagement postId={post.id} content={text} mediaPath={mediaUrl} isOwner={Boolean(user && (post.author_id === user.id || post.user_id === user.id))} />
          <div className="post-stats"><span>Publication Sanko</span></div>
          {authorId && <FeedPostControls postId={post.id} authorId={authorId} followed={followedIds.has(authorId)} />}
          <div className="post-actions"><LikeButton postId={post.id} initialCount={likesResult.error ? (post.likes ?? 0) : likes.filter(like=>like.post_id===post.id).length} initialLiked={Boolean(user && likes.some(like=>like.post_id===post.id && like.user_id===user.id))} initialReaction={user ? likes.find(like=>like.post_id===post.id && like.user_id===user.id)?.reaction ?? null : null} signedIn={Boolean(user)} /><a className="comment-label" href={`#comments-${post.id}`}>▢ <span>Commentaires</span></a><ShareButton postId={post.id} /><SaveButton postId={post.id} signedIn={Boolean(user)} initialSaved={savedPostIds.has(post.id)} /><ReportButton targetId={post.id} targetType="post" currentUserId={user?.id ?? null} /></div>
          <CommentSection postId={post.id} initialComments={comments.filter(comment=>comment.post_id===post.id).map(comment=>({id:comment.id,authorId:comment.user_id,text:comment.texte,createdAt:comment.created_at,authorName:displayName(byId.get(comment.user_id)),reactionCount:commentReactions.filter(reaction=>reaction.comment_id===comment.id).length,ownReaction:user ? commentReactions.find(reaction=>reaction.comment_id===comment.id && reaction.user_id===user.id)?.reaction ?? null : null}))} signedIn={Boolean(user)} currentUserId={user?.id ?? null} ownName={ownName} />
        </article>;
      })}
      <nav aria-label="Pagination du fil" style={{display:"flex",justifyContent:"center",alignItems:"center",gap:12,margin:"24px 0"}}>
        {page > 1 && <Link href={`/?${fil !== "recent" ? `fil=${fil}&` : ""}page=${page - 1}`} className="post-button">← Précédent</Link>}
        <span style={{color:"#91a197",fontSize:12}}>Page {page}</span>
        {hasNextPage && <Link href={`/?${fil !== "recent" ? `fil=${fil}&` : ""}page=${page + 1}`} className="post-button">Suivant →</Link>}
      </nav>
      <footer>© 2026 SANKO · Le monde se connecte. <span style={{display:"inline-flex",gap:12,marginLeft:10,flexWrap:"wrap"}}><Link href="/confidentialite">Confidentialité</Link><Link href="/conditions">Conditions d’utilisation</Link><Link href="/standards">Standards de la communauté</Link><Link href="/cookies">Cookies</Link><CookieSettingsButton label="Gérer les cookies" /></span></footer>
    </section>

    <aside className="right-column"><section className="right-card welcome"><span className="eyebrow">WELCOME TO SANKO</span><h2>The world<br/>connects here.</h2><p>Découvrez de nouvelles perspectives, partagez vos moments et trouvez votre communauté, où qu’elle soit.</p>{user ? <Link href={`/profil/${me?.username || user.id}`} className="post-button">Voir mon profil <span>→</span></Link> : <Link href="/inscription" className="post-button">Rejoindre Sanko <span>→</span></Link>}</section><section className="right-card trends"><div className="section-heading"><b>Tendances mondiales</b></div><p className="coming-soon">Explorez les membres et les conversations qui font vivre SANKO.</p><Link href="/decouvrir" className="post-button">Explorer SANKO <span>→</span></Link></section><section className="right-card suggestions"><div className="section-heading"><b>À découvrir</b></div>{profiles.filter(profile=>profile.id!==user?.id).slice(0,3).map(profile=><div className="person" key={profile.id}><div className="avatar small">{initials(displayName(profile))}</div><div><b>{displayName(profile)}</b><small>{profile.username ? `@${profile.username}` : "Membre Sanko"}</small></div><Link href={`/profil/${profile.username || profile.id}`}>Voir</Link></div>)}</section><div className="legal"><Link href="/confidentialite">Politique de confidentialité</Link><br/><Link href="/conditions">Conditions d’utilisation</Link><br/><Link href="/standards">Standards de la communauté</Link><br/><Link href="/cookies">Politique cookies</Link><br/><CookieSettingsButton label="Gérer les cookies" /><br/>Français / English</div></aside>
  </main>;
}
