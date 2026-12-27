import Link from "next/link";
import React from "react";

const TOKEN = /(https?:\/\/[^\s<>{}]+|(?<![A-Za-z0-9._%+-])@[a-zA-Z0-9_][a-zA-Z0-9_.-]{1,29})/g;

export default function RichText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(TOKEN);
  return <span className={className} style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
    {parts.map((part, index) => {
      if (/^https?:\/\//i.test(part)) {
        const clean = part.replace(/[.,!?;:)\]]+$/, "");
        const trailing = part.slice(clean.length);
        try {
          const url = new URL(clean);
          if (url.protocol !== "https:" && url.protocol !== "http:") return part;
          return <React.Fragment key={index}><a href={clean} target="_blank" rel="noopener noreferrer nofollow" style={{ color: "#42d995", textDecoration: "underline", overflowWrap: "anywhere" }}>{url.hostname.replace(/^www\./, "")}</a>{trailing}</React.Fragment>;
        } catch { return part; }
      }
      if (/^@[a-zA-Z0-9_]/.test(part)) {
        const username = part.slice(1);
        return <Link key={index} href={`/profil/${encodeURIComponent(username)}`} style={{ color: "#42d995", fontWeight: 750 }}>{part}</Link>;
      }
      return <React.Fragment key={index}>{part}</React.Fragment>;
    })}
  </span>;
}
