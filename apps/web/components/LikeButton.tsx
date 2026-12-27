"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Reaction = "👍" | "❤️" | "😂" | "😮" | "😢" | "😡";
type LikeButtonProps = {
  postId: string;
  initialCount: number;
  initialLiked: boolean;
  initialReaction?: string | null;
  signedIn: boolean;
};

const REACTIONS: { value: Reaction; label: string }[] = [
  { value: "👍", label: "J’aime" },
  { value: "❤️", label: "J’adore" },
  { value: "😂", label: "Haha" },
  { value: "😮", label: "Wouah" },
  { value: "😢", label: "Triste" },
  { value: "😡", label: "Grr" },
];

export default function LikeButton({
  postId,
  initialCount,
  initialLiked,
  initialReaction,
  signedIn,
}: LikeButtonProps) {
  const normalizedInitial = REACTIONS.some((item) => item.value === initialReaction)
    ? (initialReaction as Reaction)
    : initialLiked ? "👍" : null;
  const [count, setCount] = useState(initialCount);
  const [reaction, setReaction] = useState<Reaction | null>(normalizedInitial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  async function chooseReaction(nextReaction: Reaction | null) {
    if (!signedIn) {
      setMessage("Connectez-vous pour réagir à cette publication.");
      setPickerOpen(false);
      return;
    }
    if (busy) return;

    const previousReaction = reaction;
    const previousCount = count;
    if (previousReaction === nextReaction) nextReaction = null;

    setBusy(true);
    setMessage("");
    setReaction(nextReaction);
    setCount(Math.max(0, previousCount + (nextReaction ? 1 : 0) - (previousReaction ? 1 : 0)));

    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Votre session a expiré. Reconnectez-vous.");

      const result = nextReaction
        ? await supabase.from("likes").upsert(
            { post_id: postId, user_id: user.id, reaction: nextReaction },
            { onConflict: "post_id,user_id" },
          )
        : await supabase.from("likes").delete().eq("post_id", postId).eq("user_id", user.id);

      if (result.error) throw result.error;
      setPickerOpen(false);
    } catch (error) {
      setReaction(previousReaction);
      setCount(previousCount);
      setMessage(error instanceof Error ? error.message : "Impossible d’enregistrer votre réaction.");
    } finally {
      setBusy(false);
    }
  }

  const selected = REACTIONS.find((item) => item.value === reaction);

  return (
    <div
      className="sanko-reaction-control"
      onMouseEnter={() => setPickerOpen(true)}
      onMouseLeave={() => setPickerOpen(false)}
      onFocus={() => setPickerOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPickerOpen(false);
      }}
      style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 4 }}
    >
      <button
        type="button"
        onClick={() => chooseReaction(reaction ? null : "👍")}
        disabled={busy}
        aria-pressed={Boolean(reaction)}
        aria-label={reaction ? `Retirer la réaction ${selected?.label ?? ""}` : "Aimer cette publication"}
        style={{
          color: reaction ? "#20d58a" : "inherit",
          opacity: busy ? 0.65 : 1,
          cursor: busy ? "wait" : "pointer",
        }}
      >
        <span aria-hidden="true">{reaction ?? "♡"}</span>{" "}
        <span>{selected?.label ?? "J’aime"}</span>{" "}
        <span aria-label={`${count} réactions`}>({count})</span>
      </button>

      <button
        type="button"
        onClick={() => setPickerOpen((open) => !open)}
        disabled={busy}
        aria-label="Afficher les réactions"
        aria-expanded={pickerOpen}
        title="Choisir une réaction"
        style={{ padding: "3px 5px", lineHeight: 1, cursor: "pointer" }}
      >
        ▾
      </button>

      {pickerOpen && (
        <div
          role="group"
          aria-label="Choisir une réaction"
          className="sanko-reaction-picker"
          style={{
            position: "absolute",
            zIndex: 30,
            left: 0,
            bottom: "calc(100% + 8px)",
            display: "flex",
            gap: 5,
            padding: "8px 10px",
            borderRadius: 999,
            background: "#17251d",
            border: "1px solid #365342",
            boxShadow: "0 8px 28px rgba(0,0,0,.35)",
          }}
        >
          {REACTIONS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => chooseReaction(item.value)}
              disabled={busy}
              aria-label={item.label}
              aria-pressed={reaction === item.value}
              title={item.label}
              style={{
                border: 0,
                borderRadius: 999,
                background: reaction === item.value ? "#28583f" : "transparent",
                fontSize: 22,
                lineHeight: 1.2,
                padding: "3px 4px",
                cursor: "pointer",
                transition: "transform .12s ease",
              }}
            >
              {item.value}
            </button>
          ))}
        </div>
      )}

      {message && <small role="status" style={{ display: "block", color: "#e8a3a3", marginTop: 6 }}>{message}</small>}
    </div>
  );
}
