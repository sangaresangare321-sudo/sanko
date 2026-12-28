import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import RichText from "@/components/RichText";
import MediaAttachment from "@/components/MediaAttachment";

type Profile={id:string;username:string|null;full_name:string|null;avatar_url:string|null;bio:string|null;nom:string|null;prenom:string|null;photo:string|null;ville:string|null};
type Post={id:string;author_id:string|null;user_id:string|null;content:string|null;texte:string|null;media_url:string|null;media:string|null;media_type:string|null;type_media:string|null;created_at:string;likes:number|null};
function nameOf(p?:Profile){return p?.full_name?.trim()||[p?.prenom,p?.nom].filter(Boolean).join(" ")||p?.username||"Membre Sanko";}
function initials(s:string){return s.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]?.toUpperCase()).join("")||"S";}
export default async function DiscoverPage({searchParams}:{searchParams:Promise<{q?:string}>}){
 const {q=""}=await searchParams;const query=q.trim().slice(0,80);const needle=query.toLocaleLowerCase("fr");
 const supabase=await createClient();
 const [{data:profilesData},{data:postsData}]=await Promise.all([
  supabase.rpc("get_visible_profiles"),
  supabase.from("posts").select("id,author_id,user_id,content,texte,media_url,media,media_type,type_media,created_at,likes").order("created_at",{ascending:false}).limit(100)
 ]);
 const profiles=(profilesData??[]) as Profile[];const allPosts=(postsData??[]) as Post[];
 const matchingProfiles=profiles.filter(p=>!query||[nameOf(p),p.username??"",p.bio??"",p.ville??""].join(" ").toLocaleLowerCase("fr").includes(needle)).slice(0,30);
 const matchingPosts=allPosts.filter(p=>!query||[p.content??"",p.texte??""].join(" ").toLocaleLowerCase("fr").includes(needle)).slice(0,30);
 const byId=new Map(profiles.map(p=>[p.id,p]));
 return <main className="discover-page"><div className="discover-container">
  <Link href="/" className="discover-back">← Retour à l’accueil</Link>
  <header className="discover-hero"><span className="eyebrow">EXPLORE SANKO</span><h1>Découvrir<br/><em>de nouveaux horizons.</em></h1><p>Rencontre des personnes, trouve des communautés et explore les idées qui circulent sur SANKO.</p>
   <form action="/decouvrir" method="get" className="discover-search"><span aria-hidden="true">⌕</span><input type="search" name="q" defaultValue={query} placeholder="Rechercher une personne, une ville, une idée…" maxLength={80} aria-label="Rechercher sur SANKO"/><button type="submit">Rechercher</button>{query&&<Link href="/decouvrir" className="discover-clear">Effacer</Link>}</form>
  </header>
  <section className="discover-section"><div className="discover-section-title"><div><span className="eyebrow">LA COMMUNAUTÉ</span><h2>{query?"Personnes correspondantes":"Des personnes à découvrir"}</h2></div><span>{matchingProfiles.length} profil(s)</span></div>
   {matchingProfiles.length===0?<p className="discover-empty">Aucun profil ne correspond à cette recherche.</p>:<div className="discover-people">{matchingProfiles.map(p=><article className="discover-person" key={p.id}><div className="discover-avatar">{p.avatar_url||p.photo?<MediaAttachment path={p.avatar_url||p.photo||""} mediaType="image" alt="Photo de profil" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:initials(nameOf(p))}</div><div className="discover-person-info"><b>{nameOf(p)}</b><small>{p.username?"@"+p.username:"Membre SANKO"}{p.ville?" · "+p.ville:""}</small>{p.bio&&<p>{p.bio}</p>}</div><Link href={"/profil/"+(p.username||p.id)}>Voir le profil</Link></article>)}</div>}
  </section>
  <section className="discover-section"><div className="discover-section-title"><div><span className="eyebrow">LES CONVERSATIONS</span><h2>{query?"Publications correspondantes":"Publications récentes"}</h2></div><span>{matchingPosts.length} post(s)</span></div>
   {matchingPosts.length===0?<p className="discover-empty">Aucune publication ne correspond à cette recherche.</p>:matchingPosts.map(post=>{const author=byId.get(post.author_id||post.user_id||"");const text=post.content||post.texte||"";const media=post.media_url||post.media;const type=post.media_type||post.type_media;return <article className="discover-post" key={post.id}><div className="discover-post-author"><span className="discover-avatar small">{initials(nameOf(author))}</span><div><b>{nameOf(author)}</b><small>{new Date(post.created_at).toLocaleDateString("fr-FR",{dateStyle:"medium"})}</small></div></div>{text&&<p><RichText text={text} /></p>}{media&&<MediaAttachment path={media} mediaType={type} alt="Publication partagée" />}<div className="discover-post-footer"><span>♥ {post.likes??0}</span><Link href={"/#post-"+post.id}>Voir la conversation →</Link></div></article>})}
  </section><footer className="discover-footer">SANKO · Le monde se connecte.</footer>
 </div></main>;
}
