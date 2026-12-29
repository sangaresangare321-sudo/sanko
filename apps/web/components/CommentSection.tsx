"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import RichText from "@/components/RichText";
import EmojiPicker from "@/components/EmojiPicker";
import CommentReactionButton from "@/components/CommentReactionButton";
import ReportButton from "@/components/ReportButton";

type Comment = {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
  authorName: string;
  reactionCount: number;
  ownReaction: string | null;
};

type CommentSectionProps = {
  postId: string;
  initialComments: Comment[];
  signedIn: boolean;
  currentUserId: string | null;
  ownName: string;
};

export default function CommentSection({ postId, initialComments, signedIn, currentUserId, ownName }: CommentSectionProps) {
  const [comments, setComments] = useState(initialComments);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();
    if (!value || busy) return;
    if (!signedIn) {
      setMessage("Connectez-vous pour commenter cette publication.");
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Votre session a expiré. Reconnectez-vous.");

      const { data, error } = await supabase
        .from("commentaires")
        .insert({ post_id: postId, user_id: user.id, texte: value })
        .select("id,created_at")
        .single();

      if (error) throw error;
      setComments(current => [...current, {
        id: data.id,
        authorId: user.id,
        text: value,
        createdAt: data.created_at,
        authorName: ownName,
        reactionCount: 0,
        ownReaction: null,
      }]);
      setText("");
    } catch (error) {
      const detail = error instanceof Error
        ? error.message
        : error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "Impossible de publier le commentaire.";
      setMessage(detail);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id={`comments-${postId}`} style={{ padding: "0 18px 16px", scrollMarginTop: 90 }}>
      <small style={{ display: "block", color: "#87958c", marginBottom: 10 }}>{comments.length} commentaire(s)</small>
      {comments.length > 0 && (
        <div style={{ display: "grid", gap: 10, marginBottom: 12 }}>
          {comments.map(comment => (
            <div key={comment.id} style={{ background: "rgba(255,255,255,.035)", borderRadius: 10, padding: "9px 12px" }}>
              <b style={{ fontSize: 12 }}>{comment.authorName}</b>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#d4ddd7", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}><RichText text={comment.text} /></p>\n              <CommentReactionButton commentId={comment.id} signedIn={signedIn} initialCount={comment.reactionCount} initialReaction={comment.ownReaction} />
              <ReportButton targetId={comment.id} targetType="comment" currentUserId={currentUserId} reportedUserId={comment.authorId} />
            </div>
          ))}
        </div>
      )}
      <form onSubmit={submitComment} style={{ display: "flex", gap: 8 }}>
        <input
          aria-label="Votre commentaire"
          value={text}
          onChange={event => setText(event.target.value)}
          placeholder={signedIn ? "Écrire un commentaire…" : "Connectez-vous pour commenter"}
          maxLength={2000}
          style={{ flex: 1, minWidth: 0, borderRadius: 10, border: "1px solid rgba(255,255,255,.1)", background: "rgba(255,255,255,.04)", color: "inherit", padding: "10px 12px" }}
        />
        <button type="submit" disabled={busy || !text.trim()} style={{ border: 0, borderRadius: 10, padding: "0 14px", background: "#20d58a", color: "#062014", fontWeight: 800, opacity: busy || !text.trim() ? .55 : 1 }}>
          {busy ? "…" : "Envoyer"}
        </button>
      </form>
      {message && <small role="status" style={{ display: "block", color: "#e8a3a3", marginTop: 7 }}>{message}</small>}
    </section>
  );
}
