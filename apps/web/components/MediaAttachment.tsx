"use client";

import { CSSProperties, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MediaAttachmentProps = {
  path: string;
  mediaType: string | null;
  alt: string;
  className?: string;
  style?: CSSProperties;
  autoPlay?: boolean;
};

export default function MediaAttachment({
  path, mediaType, alt, className, style, autoPlay = false,
}: MediaAttachmentProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const isExternal = /^https:\/\//i.test(path);
  const isInlineData = /^data:(?:image|video)\//i.test(path);

  useEffect(() => {
    let active = true;
    setUrl("");
    setError("");
    if (isExternal || isInlineData) {
      // Legacy posts may contain a data URL instead of a Storage object path.
      // Render it directly; sending it to createSignedUrl produces invalid
      // /storage/.../data:image/... requests and leaves the media broken.
      setUrl(path);
      return () => { active = false; };
    }
    if (/^http:\/\//i.test(path) || /^data:/i.test(path) || !path.trim()) {
      setError("Adresse de média non sécurisée ou invalide.");
      return () => { active = false; };
    }
    const supabase = createClient();
    void supabase.storage.from("media").createSignedUrl(path, 60 * 60)
      .then(({ data, error: signedUrlError }) => {
        if (!active) return;
        if (signedUrlError || !data?.signedUrl) {
          setError("Ce média n’est pas accessible avec les droits de votre compte.");
          return;
        }
        setUrl(data.signedUrl);
      })
      .catch(() => {
        if (active) setError("Impossible de charger ce média pour le moment.");
      });
    return () => { active = false; };
  }, [path, isExternal, isInlineData]);

  async function downloadMedia() {
    if (isExternal || isInlineData || downloading) return;
    setDownloading(true);
    setError("");
    try {
      const supabase = createClient();
      const { data, error: downloadError } = await supabase.storage.from("media").download(path);
      if (downloadError || !data) throw new Error("Téléchargement refusé ou indisponible.");
      const objectUrl = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = path.split("/").pop() || (mediaType === "video" ? "sanness-video" : "sanness-photo");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
    } catch {
      setError("Le téléchargement est impossible. Vérifiez votre connexion et les droits d’accès au média.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 9, minWidth: 0 }}>
      {url ? mediaType === "video"
        ? <video className={className} src={url} controls playsInline preload="metadata" autoPlay={autoPlay} muted={autoPlay} style={style} />
        : <img className={className} src={url} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" style={style} />
        : <p role="status" style={{ color: "#9baaa1", fontSize: 13 }}>{error || "Chargement du média…"}</p>}
      {!isExternal && !isInlineData && url && (
        <button type="button" onClick={downloadMedia} disabled={downloading}
          style={{ justifySelf: "start", border: "1px solid #31513f", borderRadius: 9, padding: "8px 12px", background: "#14251b", color: "#8ce8b5", fontWeight: 750, cursor: downloading ? "wait" : "pointer" }}>
          {downloading ? "Téléchargement…" : "↓ Télécharger"}
        </button>
      )}
      {error && url && <small role="status" style={{ color: "#e8a3a3" }}>{error}</small>}
    </div>
  );
}
