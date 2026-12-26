import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type SavedPost = {
  id:string;
  content:string|null;
  texte:string|null;
  media_url:string|null;
  media:string|null;
  media_type:string|null;
  type_media:string|null;
  created_at:string;
};

export default async function SavedPostsPage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)redirect("/connexion");
  const {data:savedRows,error:savedError}=await supabase
    .from("saved_posts")
    .select("post_id,created_at")
    .eq("user_id",user.id)
    .order("created_at",{ascending:false});
  const ids=(savedRows??[]).map(row=>row.post_id);
  const {data:posts,error:postsError}=ids.length
    ? await supabase.from("posts").select("id,content,texte,media_url,media,media_type,type_media,created_at").in("id",ids)
    : {data:[],error:null};
  const byId=new Map(((posts??[]) as SavedPost[]).map(post=>[post.id,post]));
  const ordered=ids.map(id=>byId.get(id)).filter((post):post is SavedPost=>Boolean(post));

  return <main className="saved-page">
    <div className="saved-container">
      <Link href="/" className="saved-back">← Retour au fil</Link>
      <p className="eyebrow">VOTRE COLLECTION</p>
      <h1>Publications enregistrées</h1>
      <p className="saved-intro">Retrouvez ici les publications que vous souhaitez garder.</p>
      {(savedError||postsError)&&<p role="alert" className="saved-empty">Impossible de charger vos publications pour le moment.</p>}
      {!savedError&&!postsError&&ordered.length===0&&<div className="saved-empty"><b>Votre collection est vide.</b><p>Appuyez sur « Enregistrer » sous une publication pour la retrouver ici.</p><Link href="/">Découvrir le fil</Link></div>}
      {ordered.map(post=><article className="saved-card" key={post.id}>
        {(post.content||post.texte)&&<p>{post.content||post.texte}</p>}
        {(post.media_url||post.media)&&((post.media_type||post.type_media)==="video"
          ? <video src={post.media_url||post.media||""} controls playsInline />
          : <img src={post.media_url||post.media||""} alt="Média de la publication enregistrée" />)}
        <div className="saved-card-footer"><span>Publication du {new Date(post.created_at).toLocaleDateString("fr-FR")}</span><Link href={"/#post-"+post.id}>Voir dans le fil ↗</Link></div>
      </article>)}
    </div>
  </main>;
}
