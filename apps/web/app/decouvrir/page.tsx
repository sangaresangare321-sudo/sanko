import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import RichText from "@/components/RichText";
import MediaAttachment from "@/components/MediaAttachment";
import ReportButton from "@/components/ReportButton";

export const metadata: Metadata = {
  title: "Découvrir SANNESS — Réseau social et communauté",
  description: "Explorez SANNESS, le réseau social pour découvrir des profils publics, parcourir des publications et partager des idées, photos et vidéos.",
  alternates: { canonical: "/decouvrir" },
  openGraph: { type: "website", title: "Découvrir SANNESS — Réseau social et communauté", description: "Découvrez des profils et des publications sur le réseau social SANNESS.", url: "/decouvrir", siteName: "SANNESS" },
  twitter: { card: "summary", title: "Découvrir SANNESS — Réseau social", description: "Explorez les profils et publications de la communauté SANNESS." },
};

type Profile={id:string;username:string|null;full_name:string|null;avatar_url:string|null;bio:string|null;nom:string|null;prenom:string|null;photo:string|null;ville:string|null};
type Post={id:string;author_id:string|null;user_id:string|null;content:string|null;texte:string|null;media_url:string|null;media:string|null;media_type:string|null;type_media:string|null;created_at:string;likes:number|null};
function nameOf(p?:Profile){return p?.full_name?.trim()||[p?.prenom,p?.nom].filter(Boolean).join(" ")||p?.username||"Membre SANNESS";}
function initials(s:string){return s.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]?.toUpperCase()).join("")||"S";}
export default async function DiscoverPage({searchParams}:{searchParams:Promise<{q?:string;people_page?:string;posts_page?:string}>}){
 const {q="",people_page:rawPeoplePage="1",posts_page:rawPostsPage="1"}=await searchParams;
 const query=q.trim().slice(0,80);const searchTerm=query.replace(/[%_]/g," ").trim();
 const peoplePage=Math.max(1,Number.parseInt(rawPeoplePage,10)||1);
 const postsPage=Math.max(1,Number.parseInt(rawPostsPage,10)||1);
 const pageSize=20;
 const supabase=await createClient();
 const postsQuery=supabase.from("posts").select("id,author_id,user_id,content,texte,media_url,media,media_type,type_media,created_at,likes",{count:"exact"}).order("created_at",{ascending:false}).range((postsPage-1)*pageSize,postsPage*pageSize-1);
 if(searchTerm) postsQuery.ilike("content",`%${searchTerm}%`);
 const [{data:{user}},{data:profileData},{data:postsData,count:postsCount}]=await Promise.all([
  supabase.auth.getUser(),
  supabase.rpc("search_visible_profiles",{search_text:searchTerm,result_limit:pageSize+1,result_offset:(peoplePage-1)*pageSize}),
  postsQuery
 ]);
 const profileRows=(profileData??[]) as Profile[];
 const matchingProfiles=profileRows.slice(0,pageSize);
 const hasNextPeople=profileRows.length>pageSize;
 const matchingPosts=(postsData??[]) as Post[];
 const hasNextPosts=(postsCount??0)>postsPage*pageSize;
 const byId=new Map(matchingProfiles.map(p=>[p.id,p]));
 return <main className="discover-page"><div className="discover-container">
  <Link href="/" className="discover-back">← Retour à l’accueil</Link>
  <header className="discover-hero"><span className="eyebrow">EXPLORE SANNESS</span><h1>Découvrir<br/><em>de nouveaux horizons.</em></h1><p>Rencontre des personnes, trouve des communautés et explore les idées qui circulent sur SANNESS.</p>
   <form action="/decouvrir" method="get" className="discover-search"><span aria-hidden="true">⌕</span><input type="search" name="q" defaultValue={query} placeholder="Rechercher une personne, une ville, une idée…" maxLength={80} aria-label="Rechercher sur SANNESS"/><button type="submit">Rechercher</button>{query&&<Link href="/decouvrir" className="discover-clear">Effacer</Link>}</form>
  </header>
  <section className="discover-section"><div className="discover-section-title"><div><span className="eyebrow">LA COMMUNAUTÉ</span><h2>{query?"Personnes correspondantes":"Des personnes à découvrir"}</h2></div><span>{matchingProfiles.length} profil(s) · page {peoplePage}</span></div>
   {matchingProfiles.length===0?<p className="discover-empty">Aucun profil ne correspond à cette recherche.</p>:<div className="discover-people">{matchingProfiles.map(p=><article className="discover-person" key={p.id}><div className="discover-avatar">{p.avatar_url||p.photo?<MediaAttachment path={p.avatar_url||p.photo||""} mediaType="image" alt="Photo de profil" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:initials(nameOf(p))}</div><div className="discover-person-info"><b>{nameOf(p)}</b><small>{p.username?"@"+p.username:"Membre SANNESS"}{p.ville?" · "+p.ville:""}</small>{p.bio&&<p>{p.bio}</p>}</div><Link href={"/profil/"+(p.username||p.id)}>Voir le profil</Link></article>)}</div>}
   <nav aria-label="Pagination des profils" style={{display:"flex",gap:12,justifyContent:"center",marginTop:18}}>{peoplePage>1&&<Link href={`/decouvrir?q=${encodeURIComponent(query)}&people_page=${peoplePage-1}&posts_page=${postsPage}`}>← Précédent</Link>}{hasNextPeople&&<Link href={`/decouvrir?q=${encodeURIComponent(query)}&people_page=${peoplePage+1}&posts_page=${postsPage}`}>Profils suivants →</Link>}</nav>
  </section>
  <section className="discover-section"><div className="discover-section-title"><div><span className="eyebrow">LES CONVERSATIONS</span><h2>{query?"Publications correspondantes":"Publications récentes"}</h2></div><span>{matchingPosts.length} post(s) · page {postsPage}</span></div>
   {matchingPosts.length===0?<p className="discover-empty">Aucune publication ne correspond à cette recherche.</p>:matchingPosts.map(post=>{const author=byId.get(post.author_id||post.user_id||"");const text=post.content||post.texte||"";const media=post.media_url||post.media;const type=post.media_type||post.type_media;return <article className="discover-post" key={post.id}><div className="discover-post-author"><span className="discover-avatar small">{initials(nameOf(author))}</span><div><b>{nameOf(author)}</b><small>{new Date(post.created_at).toLocaleDateString("fr-FR",{dateStyle:"medium"})}</small></div></div>{text&&<p><RichText text={text} /></p>}{media&&<MediaAttachment path={media} mediaType={type} alt="Publication partagée" />}<div className="discover-post-footer"><span>♥ {post.likes??0}</span><Link href={"/#post-"+post.id}>Voir la conversation →</Link><ReportButton targetId={post.id} targetType="post" currentUserId={user?.id ?? null} /></div></article>})}
   <nav aria-label="Pagination des publications" style={{display:"flex",gap:12,justifyContent:"center",marginTop:18}}>{postsPage>1&&<Link href={`/decouvrir?q=${encodeURIComponent(query)}&people_page=${peoplePage}&posts_page=${postsPage-1}`}>← Précédent</Link>}{hasNextPosts&&<Link href={`/decouvrir?q=${encodeURIComponent(query)}&people_page=${peoplePage}&posts_page=${postsPage+1}`}>Publications suivantes →</Link>}</nav>
  </section><footer className="discover-footer">SANNESS · Le monde se connecte.</footer>
 </div></main>;
}
