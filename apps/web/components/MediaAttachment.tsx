"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MediaAttachmentProps = {
  path: string;
  mediaType?: string | null;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
};

export default function MediaAttachment({ path, mediaType, alt, className, style }: MediaAttachmentProps) {
  const [source, setSource] = useState("");
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const isExternal = /^https:\/\//i.test(path);

  useEffect(() => {
    let active = true;
    if (isExternal) {
      setSource(path);
      return () => { active = false; };
    }
    setSource("");
    setError("");
    const supabase = createClient();
    supabase.storage.from("media").createSignedUrl(path, 60 * 60)
      .then(({ data, error: signedUrlError }) => {
        if (!active) return;
        if (signedUrlError || !data?.signedUrl) {
          setError("Ce média n’est pas accessible avec les droits de votre compte.");
          return;
        }
        setSource(data.signedUrl);
      })
      .catch(() => { if (active) setError("Impossible de charger ce média pour le moment."); });
    return () => { active = false; };
  }, [path, isExternal]);

  async function downloadMedia() {
    if (isExternal || downloading) return;
    setDownloading(true);
    setError("");
    try {
      const supabase = createClient();
      const { data, error: downloadError } = await supabase.storage.from("media").download(path);
      if (downloadError || !data) throw new Error("Téléchargement refusé ou indisponible.");
      const objectUrl = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = path.split("/").pop() || (mediaType === "video" ? "sanko-video" : "sanko-photo");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "Téléchargement impossible.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 9, minWidth: 0 }}>
      {source ? mediaType === "video"
        ? <video className={className} src={source} controls playsInline preload="metadata" referrerPolicy="no-referrer" style={style} />
        : <img className={className} src={source} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" style={style} />
        : <p role="status" style={{ color: "#9baaa1", fontSize: 13 }}>{error || "Chargement du média…"}</p>}
      {!isExternal && source && (
        <button type="button" onClick={downloadMedia} disabled={downloading}
          style={{ justifySelf: "start", border: "1px solid #31513f", borderRadius: 9, padding: "8px 12px", background: "#14251b", color: "#8ce8b5", fontWeight: 750, cursor: downloading ? "wait" : "pointer" }}>
          {downloading ? "Téléchargement…" : "↓ Télécharger"}
        </button>
      )}
      {error && source && <small role="status" style={{ color: "#e8a3a3" }}>{error}</small>}
    </div>
  );
}
