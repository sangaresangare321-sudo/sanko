import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

export const SUPABASE_URL = "https://nwukbnpbltriuzcjkkly.supabase.co";
export const SUPABASE_KEY = "sb_publishable_lDe4qnoQMsqK4uIfksSpFg_PeSPcDTT";
export const MEDIA_BUCKET = "media";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export function detectMediaType(fileOrUrl) {
  if (!fileOrUrl) return null;
  if (typeof fileOrUrl === "object" && fileOrUrl.type) {
    if (fileOrUrl.type.startsWith("video/")) return "video";
    if (fileOrUrl.type.startsWith("image/")) return "image";
  }
  const value = String(fileOrUrl);
  if (/\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(value)) return "video";
  return "image";
}

export function renderMediaHtml(url, mediaType) {
  if (!url) return "";
  const type = mediaType || detectMediaType(url);

  if (type === "video") {
    return `
      <video
        src="${url}"
        controls
        playsinline
        preload="metadata"
        style="width:100%;border-radius:10px;max-height:420px;background:#000;margin-top:8px;"
      ></video>
    `;
  }

  return `
    <img
      src="${url}"
      alt="Média SANKO"
      loading="lazy"
      style="width:100%;border-radius:10px;max-height:420px;object-fit:cover;margin-top:8px;"
    />
  `;
}

export async function uploadMediaFile(file, folder = "posts") {
  const mediaType = detectMediaType(file);
  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, { cacheControl: "3600", upsert: false });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return { publicUrl: data.publicUrl, mediaType };
}
