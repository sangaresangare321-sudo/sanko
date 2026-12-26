"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type FollowButtonProps = {
  profileId: string;
  initialFollowing: boolean;
  initialFollowerCount: number;
  signedIn: boolean;
  isOwnProfile: boolean;
};

export default function FollowButton({ profileId, initialFollowing, initialFollowerCount, signedIn, isOwnProfile }: FollowButtonProps) {
  const [following, setFollowing] = useState(initialFollowing);
  const [followerCount, setFollowerCount] = useState(initialFollowerCount);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function toggleFollow() {
    if (!signedIn) {
      setMessage("Connectez-vous pour suivre ce membre.");
      return;
    }
    if (busy) return;

    setBusy(true);
    setMessage("");
    const previous = following;
    const previousCount = followerCount;
    setFollowing(!previous);
    setFollowerCount(count => Math.max(0, count + (previous ? -1 : 1)));

    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Votre session a expiré. Reconnectez-vous.");

      const result = previous
        ? await supabase.from("follows").delete().eq("follower_id", user.id).eq("following_id", profileId)
        : await supabase.from("follows").insert({ follower_id: user.id, following_id: profileId });

      if (result.error) throw result.error;
    } catch (error) {
      setFollowing(previous);
      setFollowerCount(previousCount);
      setMessage(error instanceof Error ? error.message : "Impossible de mettre à jour l’abonnement.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginTop: 12 }}>
      <span style={{ color: "#c6d3ca", fontSize: 13 }}><b style={{ color: "#f4f8f5" }}>{followerCount}</b> abonnés</span>
      {!isOwnProfile && <button
        type="button"
        onClick={toggleFollow}
        disabled={busy}
        aria-pressed={following}
        style={{
          marginTop: 0, padding: "10px 16px", borderRadius: 10,
          border: following ? "1px solid #355b48" : 0,
          background: following ? "#17251d" : "#20d58a",
          color: following ? "#cce8d8" : "#062014",
          fontWeight: 800, cursor: busy ? "wait" : "pointer", opacity: busy ? .65 : 1
        }}
      >
        {busy ? "…" : following ? "Abonné(e)" : "Suivre"}
      </button>}
      {message && <small role="status" style={{ display: "block", color: "#e8a3a3", marginTop: 7 }}>{message}</small>}
    </div>
  );
}
