"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LikeButtonProps = {
  postId: string;
  initialCount: number;
  initialLiked: boolean;
  signedIn: boolean;
};

export default function LikeButton({ postId, initialCount, initialLiked, signedIn }: LikeButtonProps) {
  const [count, setCount] = useState(initialCount);
  const [liked, setLiked] = useState(initialLiked);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function toggleLike() {
    if (!signedIn) {
      setMessage("Connectez-vous pour aimer cette publication.");
      return;
    }
    if (busy) return;

    setBusy(true);
    setMessage("");
    const previousLiked = liked;
    const previousCount = count;
    setLiked(!previousLiked);
    setCount(Math.max(0, previousCount + (previousLiked ? -1 : 1)));

    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Votre session a expiré. Reconnectez-vous.");

      const result = previousLiked
        ? await supabase.from("likes").delete().eq("post_id", postId).eq("user_id", user.id)
        : await supabase.from("likes").insert({ post_id: postId, user_id: user.id });

      if (result.error) throw result.error;
    } catch (error) {
      setLiked(previousLiked);
      setCount(previousCount);
      setMessage(error instanceof Error ? error.message : "Impossible de mettre à jour le J’aime.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggleLike}
        disabled={busy}
        aria-pressed={liked}
        aria-label={liked ? "Retirer le J’aime" : "Aimer cette publication"}
        style={{ color: liked ? "#20d58a" : "inherit", opacity: busy ? 0.65 : 1 }}
      >
        {liked ? "♥" : "♡"} <span>J’aime</span>
      </button>
      {message && <small role="status" style={{ display: "block", color: "#e8a3a3", marginTop: 6 }}>{message}</small>}
      <span className="sr-only" aria-live="polite">{count} J’aime</span>
    </div>
  );
}
