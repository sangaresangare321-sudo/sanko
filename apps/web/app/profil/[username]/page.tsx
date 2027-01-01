import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import FollowButton from "@/components/FollowButton";
import ReportButton from "@/components/ReportButton";
import BlockButton from "@/components/BlockButton";
import RichText from "@/components/RichText";
import MediaAttachment from "@/components/MediaAttachment";
import PostManagement from "@/components/PostManagement";

type ProfilePost = { id: string; content: string | null; texte: string | null; media_url: string | null; media: string | null; media_type: string | null; type_media: string | null; created_at: string; likes: number | null };

type Profile = {
  id:string; username:string|null; full_name:string|null; avatar_url:string|null;
  bio:string|null; nom:string|null; prenom:string|null; photo:string|null;
  ville:string|null; created_at:string;
};

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const supabase = await createClient();
  const { data: profiles, error } = await supabase.rpc("get_visible_profiles");
  const profile = !error
    ? (profiles as Profile[] | null)?.find(item => item.username === username || item.id === username)
    : null;

  if (!profile) {
    return {
      title: "Profil introuvable — SANNESS",
      robots: { index: false, follow: false },
    };
  }

  const name = profile.full_name?.trim()
    || [profile.prenom, profile.nom].filter(Boolean).join(" ")
    || profile.username
    || "Membre SANNESS";
  const handle = profile.username || username;
  const title = `${name} (@${handle})`;
  const description = (profile.bio?.trim()
    || `Découvrez le profil public de ${name} sur SANNESS.`).replace(/\\s+/g, " ").slice(0, 160);
  const canonical = `/profil/${encodeURIComponent(handle)}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      siteName: "SANNESS",
    },
  };
}

export default async function ProfilePage({params}:{params:Promise<{username:string}>}) {
  const {username}=await params;
  const supabase=await createClient();
  const {data:profiles,error}=await supabase.rpc("get_visible_profiles");
  if(error) notFound();
  const profile=(profiles as Profile[]|null)?.find(item=>item.username===username || item.id===username);
  if(!profile) notFound();
  const {data:{user}}=await supabase.auth.getUser();
  const [{data:posts},{data:follows},{data:blocked},{data:legacyBlocked}]=await Promise.all([
    supabase.from("posts").select("id,content,texte,media_url,media,media_type,type_media,created_at,likes").or(`author_id.eq.${profile.id},user_id.eq.${profile.id}`).order("created_at",{ascending:false}).limit(30),
    supabase.from("follows").select("follower_id,following_id").or(`follower_id.eq.${profile.id},following_id.eq.${profile.id}`),
    user && user.id!==profile.id ? supabase.from("bloques").select("id").eq("user_id",user.id).eq("bloque_id",profile.id).maybeSingle() : Promise.resolve({data:null,error:null}),
    user && user.id!==profile.id ? supabase.from("blocages").select("bloque_id").eq("user_id",user.id).eq("bloque_id",profile.id).maybeSingle() : Promise.resolve({data:null,error:null}),
  ]);
  const name=profile.full_name?.trim() || [profile.prenom,profile.nom].filter(Boolean).join(" ") || profile.username || "Membre SANNESS";
  const avatar=profile.avatar_url || profile.photo;
  const initials=name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase();
  const followRows=follows ?? [];
  const followersCount=followRows.filter((row:{follower_id:string;following_id:string})=>row.following_id===profile.id).length;
  const followingCount=followRows.filter((row:{follower_id:string;following_id:string})=>row.follower_id===profile.id).length;
  const isFollowing=Boolean(user && followRows.some((row:{follower_id:string;following_id:string})=>row.follower_id===user.id && row.following_id===profile.id));
  return <main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:24}}>
    <div style={{maxWidth:850,margin:"0 auto"}}>
      <Link href="/" style={{color:"#42d995",textDecoration:"none"}}>← Retour à SANNESS</Link>
      <section style={{marginTop:24,border:"1px solid #263c32",borderRadius:22,overflow:"hidden",background:"#101914"}}>
        <div style={{height:130,background:"linear-gradient(120deg,#14583b,#10251b 55%,#1e382b)"}}/>
        <div style={{padding:"0 28px 28px"}}>
          <div style={{marginTop:-38,width:82,height:82,borderRadius:24,border:"4px solid #101914",background:"#1b3d2d",display:"grid",placeItems:"center",fontSize:25,fontWeight:800,overflow:"hidden"}}>
            {avatar?<MediaAttachment path={avatar} mediaType="image" alt="Photo de profil" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:initials}
          </div>
          <h1 style={{margin:"14px 0 4px",fontSize:30}}>{name}</h1>
          <p style={{margin:"0 0 12px",color:"#8fa096"}}>@{profile.username || "membre"}</p>
          {profile.bio&&<p style={{lineHeight:1.6}}>{profile.bio}</p>}
          <div style={{display:"flex",gap:22,marginTop:16,color:"#c6d3ca",fontSize:14}}>
            <span><b style={{color:"#f4f8f5"}}>{followersCount}</b> abonnés</span>
            <span><b style={{color:"#f4f8f5"}}>{followingCount}</b> abonnements</span>
          </div>
          <FollowButton profileId={profile.id} initialFollowing={isFollowing} initialFollowerCount={followersCount} signedIn={Boolean(user)} isOwnProfile={user?.id===profile.id} />
          <div style={{marginTop:10,display:"flex",alignItems:"start",gap:8,flexWrap:"wrap"}}><ReportButton targetId={profile.id} targetType="profile" currentUserId={user?.id ?? null} /><BlockButton profileId={profile.id} currentUserId={user?.id ?? null} initialBlocked={Boolean(blocked || legacyBlocked)} signedIn={Boolean(user)} isOwnProfile={user?.id===profile.id} /></div>
          {profile.ville&&<p style={{color:"#9baaa1",fontSize:13}}>⌖ {profile.ville}</p>}
          {user?.id===profile.id&&<Link href="/parametres/profil" style={{display:"inline-block",marginTop:12,padding:"10px 14px",borderRadius:10,background:"#20d58a",color:"#062014",textDecoration:"none",fontWeight:800}}>Modifier mon profil</Link>}
        </div>
      </section>
      <h2 style={{marginTop:30}}>Publications</h2>
      {((posts??[]) as ProfilePost[]).length===0?<p style={{color:"#91a198"}}>Aucune publication visible pour le moment.</p>:((posts??[]) as ProfilePost[]).map((post)=><article key={post.id} style={{padding:20,marginTop:14,border:"1px solid #263c32",borderRadius:16,background:"#101914"}}>
        {(post.content||post.texte)&&<p style={{lineHeight:1.6}}><RichText text={post.content||post.texte||""} /></p>}
        {(post.media_url||post.media)&&<MediaAttachment path={(post.media_url||post.media)!} mediaType={post.media_type||post.type_media} alt="Publication" style={{width:"100%",maxHeight:500,objectFit:"contain",borderRadius:12}} />}
        <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}><PostManagement postId={post.id} content={post.content||post.texte||""} mediaPath={post.media_url||post.media} isOwner={user?.id===profile.id} /><ReportButton targetId={post.id} targetType="post" currentUserId={user?.id ?? null} /></div>
        <small style={{color:"#8fa096"}}>{new Date(post.created_at).toLocaleString("fr-FR")} · ♥ {post.likes??0}</small>
      </article>)}
    </div>
  </main>;
}
