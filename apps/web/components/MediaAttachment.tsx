"use client";

import { CSSProperties, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function MediaAttachment({ path, mediaType, alt, className, style }: {
  path: string;
  mediaType: string | null;
  alt: string;
  className?: string;
  style?: CSSProperties;
}) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    let active = true;
    if (path.startsWith("https://") || path.startsWith("http://")) {
      setUrl(path);
      return () => { active = false; };
    }
    const supabase = createClient();
    void supabase.storage.from("media").createSignedUrl(path, 60 * 60)
      .then(({ data, error }) => {
        if (active && !error && data?.signedUrl) setUrl(data.signedUrl);
      });
    return () => { active = false; };
  }, [path]);

  if (!url) return <div className={className} role="status" aria-label="Chargement du média" style={{ ...style, minHeight: 120, background: "#142019", borderRadius: 12 }} />;
  return mediaType === "video"
    ? <video className={className} style={style} src={url} controls playsInline preload="metadata" />
    : <img className={className} style={style} src={url} alt={alt} loading="lazy" />;
}
