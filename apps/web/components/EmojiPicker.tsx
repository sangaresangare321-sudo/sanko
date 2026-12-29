"use client";

import { useState } from "react";

const EMOJIS = [
  "😀","😃","😄","😁","😆","🥹","😂","🤣","😊","😍","🥰","😘","😎","🤩","🥳",
  "😢","😭","😡","🙏","👏","🙌","👍","👎","❤️","🧡","💛","💚","💙","💜","🔥",
  "✨","💯","🎉","🌍","🌱","🎶","💃","🕺","⚽","🏆","🤝","💡","🚀","🇨🇮","🇸🇳",
  "🇨🇲","🇳🇬","🇬🇭","🇨🇩",
];

export default function EmojiPicker({
  onSelect,
  label = "Ajouter un emoji",
}: {
  onSelect: (emoji: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative", display: "inline-flex" }}>
      <button type="button" aria-label={label} aria-expanded={open}
        onClick={() => setOpen(value => !value)}
        style={{ border: "1px solid rgba(255,255,255,.14)", borderRadius: 9, padding: "7px 10px", background: "rgba(255,255,255,.05)", color: "inherit", cursor: "pointer", fontSize: 18, lineHeight: 1 }}>
        😊
      </button>
      {open && <div role="group" aria-label="Choisir un emoji"
        style={{ position: "absolute", zIndex: 30, left: 0, bottom: "calc(100% + 8px)", width: 264, maxHeight: 190, overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3, padding: 9, border: "1px solid #355344", borderRadius: 12, background: "#101914", boxShadow: "0 12px 32px rgba(0,0,0,.35)" }}>
        {EMOJIS.map(emoji => <button key={emoji} type="button"
          onClick={() => { onSelect(emoji); setOpen(false); }}
          aria-label={`Insérer ${emoji}`}
          style={{ border: 0, borderRadius: 7, background: "transparent", padding: 5, fontSize: 21, cursor: "pointer" }}>{emoji}</button>)}
      </div>}
    </div>
  );
}
