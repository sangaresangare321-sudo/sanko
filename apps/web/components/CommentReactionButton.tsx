"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Reaction = "👍" | "❤️" | "😂" | "😮" | "😢" | "😡";
const OPTIONS: Reaction[] = ["👍", "❤️", "😂", "😮", "😢", "😡"];

export default function CommentReactionButton({
  commentId, signedIn, initialCount, initialReaction,
}: {
  commentId: string; signedIn: boolean; initialCount: number; initialReaction: string | null;
}) {
  const [count, setCount] = useState(initialCount);
  const [reaction, setReaction] = useState<Reaction | null>(
    OPTIONS.includes(initialReaction as Reaction) ? initialReaction as Reaction : null
  );
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function choose(value: Reaction) {
    if (!signedIn) { setMessage("Connectez-vous pour réagir."); return; }
    if (busy) return;
    const next = reaction === value ? null : value;
    const old = reaction;
    setReaction(next);
    setCount(n => Math.max(0, n + (next ? 1 : 0) - (old ? 1 : 0)));
    setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Votre session a expiré. Reconnectez-vous.");
      const result = next
        ? await supabase.from("comment_reactions").upsert(
            { comment_id: commentId, user_id: user.id, reaction: next },
            { onConflict: "comment_id,user_id" }
          )
        : await supabase.from("comment_reactions").delete().eq("comment_id", commentId).eq("user_id", user.id);
      if (result.error) throw result.error;
      setOpen(false);
    } catch (error) {
      setReaction(old);
      setCount(n => Math.max(0, n - (next ? 1 : 0) + (old ? 1 : 0)));
      setMessage(error instanceof Error ? error.message : "Impossible d’enregistrer la réaction.");
    } finally { setBusy(false); }
  }

  return <div style={{display:"flex",alignItems:"center",gap:7,marginTop:6,flexWrap:"wrap"}}>
    <button type="button" onClick={() => setOpen(v => !v)} disabled={busy}
      aria-expanded={open} style={{border:0,background:"transparent",color:reaction?"#20d58a":"#9aaba0",padding:"3px 0",fontSize:12,cursor:"pointer"}}>
      {reaction || "☺"} Réagir{count ? ` · ${count}` : ""}
    </button>
    {open && <div role="group" aria-label="Réagir au commentaire" style={{display:"flex",gap:5,padding:"4px 7px",borderRadius:20,background:"#17251d",border:"1px solid #365342"}}>
      {OPTIONS.map(item=><button key={item} type="button" onClick={()=>choose(item)} disabled={busy}
        aria-label={`Réagir avec ${item}`} aria-pressed={reaction===item}
        style={{border:0,borderRadius:20,padding:"3px 5px",fontSize:19,background:reaction===item?"#28583f":"transparent",cursor:"pointer"}}>{item}</button>)}
    </div>}
    {message && <small role="status" style={{color:"#e8a3a3"}}>{message}</small>}
  </div>;
}
