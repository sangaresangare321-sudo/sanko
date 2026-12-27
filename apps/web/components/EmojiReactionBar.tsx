"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const OPTIONS = ["❤️", "😂", "😮", "😢", "🔥", "👏", "🙏", "😍"] as const;
type Reaction = { emoji: string; user_id: string };
type Props = { targetType: "post" | "comment"; targetId: string; initialReactions: Reaction[]; userId: string | null };

export default function EmojiReactionBar({ targetType, targetId, initialReactions, userId }: Props) {
  const [reactions, setReactions] = useState(initialReactions);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const table = targetType === "post" ? "post_reactions" : "comment_reactions";
  const foreignKey = targetType === "post" ? "post_id" : "comment_id";

  async function toggle(emoji: string) {
    if (!userId) { setMessage("Connectez-vous pour réagir."); return; }
    if (busy) return;
    setBusy(true); setMessage("");
    const previous = reactions;
    const current = previous.find(item => item.user_id === userId);
    const next = current?.emoji === emoji
      ? previous.filter(item => item.user_id !== userId)
      : [...previous.filter(item => item.user_id !== userId), { emoji, user_id: userId }];
    setReactions(next);
    try {
      const supabase = createClient();
      if (current?.emoji === emoji) {
        const { error } = await supabase.from(table).delete().eq(foreignKey, targetId).eq("user_id", userId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from(table).upsert(
          { [foreignKey]: targetId, user_id: userId, emoji },
          { onConflict: `${foreignKey},user_id` }
        );
        if (error) throw error;
      }
    } catch (error) {
      setReactions(previous);
      setMessage(error instanceof Error ? error.message : "Réaction impossible.");
    } finally { setBusy(false); }
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap", marginTop: 8 }}>
      {OPTIONS.map(emoji => {
        const count = reactions.filter(item => item.emoji === emoji).length;
        const active = reactions.some(item => item.user_id === userId && item.emoji === emoji);
        return <button key={emoji} type="button" onClick={() => void toggle(emoji)} disabled={busy}
          aria-pressed={active} aria-label={`Réagir ${emoji}, ${count} réaction(s)`}
          style={{ border: active ? "1px solid #20d58a" : "1px solid rgba(255,255,255,.1)", borderRadius: 999, padding: "4px 8px", background: active ? "rgba(32,213,138,.14)" : "rgba(255,255,255,.035)", color: "inherit", cursor: "pointer", opacity: busy ? .65 : 1, fontSize: 12 }}>
          {emoji}{count > 0 ? ` ${count}` : ""}
        </button>;
      })}
      {message && <small role="status" style={{ color: "#e8a3a3", fontSize: 10 }}>{message}</small>}
    </div>
  );
}
