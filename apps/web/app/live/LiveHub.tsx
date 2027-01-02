"use client";

import Script from "next/script";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export type LiveItem = {
  id: string;
  host_id: string;
  title: string;
  room_name: string;
  status: "live" | "ended";
  started_at: string;
};

type CommentItem = {
  id: string;
  user_id: string;
  text: string;
  created_at: string;
};

type TrackLike = { attach: () => HTMLMediaElement; detach?: () => HTMLMediaElement[]; mediaStreamTrack?: MediaStreamTrack };
type ParticipantLike = {
  setCameraEnabled: (enabled: boolean) => Promise<unknown>;
  setMicrophoneEnabled: (enabled: boolean) => Promise<unknown>;
  getTrackPublication?: (source: string) => { videoTrack?: TrackLike } | undefined;
};
type RoomLike = {
  switchActiveDevice: (kind: "videoinput", deviceId: string) => Promise<boolean>;
  getActiveDevice: (kind: "videoinput") => string | undefined;
  on: (event: string, handler: (...args: unknown[]) => void) => RoomLike;
  connect: (url: string, token: string) => Promise<void>;
  disconnect: () => Promise<void>;
  localParticipant: ParticipantLike;
};
type LiveKitGlobal = {
  Room: new (options?: Record<string, unknown>) => RoomLike;
  RoomEvent: Record<string, string>;
};
declare global {
  interface Window { LivekitClient?: LiveKitGlobal; }
}

type Props = {
  initialLives: LiveItem[];
  hostNames: Record<string, string>;
  currentUserId: string;
};

export default function LiveHub({ initialLives, hostNames, currentUserId }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [lives, setLives] = useState(initialLives);
  const [sdkReady, setSdkReady] = useState(false);
  const [title, setTitle] = useState("");
  const [activeLive, setActiveLive] = useState<LiveItem | null>(null);
  const [role, setRole] = useState<"host" | "viewer" | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentText, setCommentText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);
  const [activeCameraId, setActiveCameraId] = useState("");
  const [brightness, setBrightness] = useState(100);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const roomRef = useRef<RoomLike | null>(null);
  const videoRef = useRef<HTMLDivElement | null>(null);
  const pendingTracks = useRef<Array<{ track: TrackLike; muted: boolean }>>([]);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === videoRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  const toggleFullscreen = async () => {
    const stage = videoRef.current;
    if (!stage) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (stage.requestFullscreen) {
        await stage.requestFullscreen();
        return;
      }
      const video = stage.querySelector("video") as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
      if (video?.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
        return;
      }
      setError("Le plein écran n’est pas pris en charge par ce navigateur.");
    } catch {
      setError("Impossible d’activer le plein écran. Vérifie les autorisations du navigateur.");
    }
  };
  const lastCommentAt = useRef(0);

  const attachTrack = useCallback((track: TrackLike, muted = false) => {
    const stage = videoRef.current;
    if (!stage) {
      pendingTracks.current.push({ track, muted });
      return;
    }
    const element = track.attach();
    if (element instanceof HTMLVideoElement) {
      element.autoplay = true;
      element.muted = muted;
      element.playsInline = true;
      element.style.width = "100%";
      element.style.height = "100%";
      element.style.objectFit = "contain";
    } else if (element instanceof HTMLAudioElement) {
      element.autoplay = true;
      element.style.display = "none";
    }
    stage.querySelector("[data-video-placeholder]")?.remove();
    stage.appendChild(element);
  }, []);

  useEffect(() => {
    if (!activeLive || !videoRef.current || pendingTracks.current.length === 0) return;
    const queued = pendingTracks.current.splice(0);
    queued.forEach(({ track, muted }) => attachTrack(track, muted));
  }, [activeLive, attachTrack]);

  const syncTorchSupport = useCallback(() => {
    const cameraTrack = roomRef.current?.localParticipant.getTrackPublication?.("camera")?.videoTrack;
    const capabilities = cameraTrack?.mediaStreamTrack?.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
    setTorchSupported(Boolean(capabilities?.torch));
    setTorchOn(false);
  }, []);

  const toggleTorch = async () => {
    const cameraTrack = roomRef.current?.localParticipant.getTrackPublication?.("camera")?.videoTrack;
    const mediaTrack = cameraTrack?.mediaStreamTrack;
    const capabilities = mediaTrack?.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
    if (!mediaTrack || !capabilities?.torch) {
      setTorchSupported(false);
      setTorchOn(false);
      setError("La lampe torche n’est pas disponible avec cette caméra ou ce navigateur.");
      return;
    }
    const nextValue = !torchOn;
    try {
      await mediaTrack.applyConstraints({ advanced: [{ torch: nextValue } as MediaTrackConstraintSet] });
      setTorchOn(nextValue);
      setError("");
      setNotice(nextValue ? "Lampe torche activée." : "Lampe torche désactivée.");
    } catch {
      setTorchSupported(false);
      setTorchOn(false);
      setError("Impossible de commander la lampe torche. Essaie avec la caméra arrière de ton téléphone.");
    }
  };

  const refreshLives = useCallback(async () => {
    const { data } = await supabase.from("lives")
      .select("id,host_id,title,room_name,status,started_at")
      .eq("status", "live")
      .order("started_at", { ascending: false })
      .limit(50);
    if (data) setLives(data as LiveItem[]);
  }, [supabase]);

  useEffect(() => {
    const channel = supabase.channel("sanness-live-hub")
      .on("postgres_changes", { event: "*", schema: "public", table: "lives" }, () => { void refreshLives(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [refreshLives, supabase]);

  const leaveRoom = useCallback(async () => {
    if (roomRef.current) {
      await roomRef.current.disconnect().catch(() => undefined);
      roomRef.current = null;
    }
    if (videoRef.current) videoRef.current.replaceChildren();
    pendingTracks.current = [];
    setActiveLive(null);
    setRole(null);
    setComments([]);
  }, []);

  useEffect(() => () => { void roomRef.current?.disconnect(); }, []);

  const connectToLive = useCallback(async (live: LiveItem, requestedRole: "host" | "viewer") => {
    setError("");
    setNotice("");
    if (!window.LivekitClient) {
      setError("Le lecteur vidéo sécurisé n'est pas encore chargé. Réessaie dans quelques secondes.");
      return false;
    }
    setBusy(true);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session) throw new Error("Ta session a expiré. Reconnecte-toi.");
      const { data: tokenData, error: tokenError } = await supabase.functions.invoke("live-token", {
        body: { live_id: live.id, role: requestedRole },
      });
      if (tokenError || !tokenData?.token || !tokenData?.url) {
        throw new Error(tokenData?.error || tokenError?.message || "Impossible de préparer le direct.");
      }

      const room = new window.LivekitClient.Room({ adaptiveStream: true, dynacast: true });
      const events = window.LivekitClient.RoomEvent;
      room.on(events.TrackSubscribed || "trackSubscribed", (...args: unknown[]) => {
        const track = args[0] as TrackLike | undefined;
        if (track) attachTrack(track);
      });
      room.on(events.TrackUnsubscribed || "trackUnsubscribed", (...args: unknown[]) => {
        const track = args[0] as TrackLike | undefined;
        if (track) track.detach?.().forEach((element) => element.remove());
      });
      if (videoRef.current) videoRef.current.replaceChildren();
      await room.connect(tokenData.url, tokenData.token);
      roomRef.current = room;
      if (requestedRole === "host") {
        await room.localParticipant.setCameraEnabled(true);
        await room.localParticipant.setMicrophoneEnabled(true);
        const availableCameras = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = availableCameras.filter((device) => device.kind === "videoinput");
        setCameraDevices(videoInputs);
        setActiveCameraId(room.getActiveDevice("videoinput") || videoInputs[0]?.deviceId || "");
        const localVideo = room.localParticipant.getTrackPublication?.("camera")?.videoTrack;
        if (localVideo) attachTrack(localVideo, true);
        syncTorchSupport();
      }
      setActiveLive(live);
      setRole(requestedRole);
      setBrightness(100);
      const { data: existingComments } = await supabase.from("live_comments")
        .select("id,user_id,text,created_at")
        .eq("live_id", live.id)
        .is("moderation_hidden_at", null)
        .order("created_at", { ascending: true })
        .limit(100);
      setComments((existingComments ?? []) as CommentItem[]);
      setNotice(requestedRole === "host" ? "Tu es en direct. Garde cette page ouverte." : "Tu regardes maintenant le direct.");
      return true;
    } catch (cause) {
      await roomRef.current?.disconnect().catch(() => undefined);
      roomRef.current = null;
      pendingTracks.current = [];
      setActiveLive(null);
      setRole(null);
      const message = cause instanceof Error ? cause.message : "Une erreur est survenue pendant la connexion.";
      setError(message);
      if (requestedRole === "host") {
        await supabase.from("lives").update({ status: "ended", ended_at: new Date().toISOString() }).eq("id", live.id).eq("host_id", currentUserId);
        await refreshLives();
      }
      return false;
    } finally {
      setBusy(false);
    }
  }, [attachTrack, currentUserId, refreshLives, supabase, syncTorchSupport]);

  useEffect(() => {
    if (!activeLive) return;
    const channel = supabase.channel("live-comments-" + activeLive.id)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "live_comments",
        filter: "live_id=eq." + activeLive.id,
      }, (payload) => {
        const item = payload.new as CommentItem & { moderation_hidden_at?: string | null };
        if (!item.moderation_hidden_at) setComments((current) => current.some((comment) => comment.id === item.id) ? current : [...current, item].slice(-100));
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [activeLive, supabase]);

  const startLive = async () => {
    const cleanTitle = title.trim() || ("Direct de " + (hostNames[currentUserId] || "SANNESS"));
    if (!sdkReady) { setError("Le service vidéo est en cours de chargement."); return; }
    setBusy(true);
    setError("");
    const roomName = "sanness-" + crypto.randomUUID();
    const { data: live, error: insertError } = await supabase.from("lives")
      .insert({ host_id: currentUserId, title: cleanTitle, room_name: roomName })
      .select("id,host_id,title,room_name,status,started_at")
      .single();
    setBusy(false);
    if (insertError || !live) { setError(insertError?.message || "Impossible de créer le direct."); return; }
    const item = live as LiveItem;
    await refreshLives();
    setTitle("");
    await connectToLive(item, "host");
  };

  const switchCamera = async () => {
    const room = roomRef.current;
    if (!room || role !== "host") return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cameras = devices.filter((device) => device.kind === "videoinput");
      setCameraDevices(cameras);
      if (cameras.length < 2) {
        setError("Aucune deuxième caméra détectée sur cet appareil.");
        return;
      }
      const currentIndex = cameras.findIndex((device) => device.deviceId === activeCameraId);
      const nextCamera = cameras[(currentIndex + 1) % cameras.length];
      const switched = await room.switchActiveDevice("videoinput", nextCamera.deviceId);
      if (!switched) throw new Error("Le navigateur n’a pas pu changer de caméra.");
      setActiveCameraId(nextCamera.deviceId);
      syncTorchSupport();
      const label = nextCamera.label.toLowerCase();
      const facing = /back|rear|environment|arrière|dos/.test(label)
        ? "arrière"
        : /front|user|avant|facetime/.test(label) ? "avant" : "autre";
      setNotice(facing === "autre" ? "Caméra changée." : "Caméra " + facing + " activée.");
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible de changer de caméra.");
    }
  };

  const endLive = async () => {
    if (!activeLive || role !== "host") return;
    setBusy(true);
    const { error: endError } = await supabase.from("lives")
      .update({ status: "ended", ended_at: new Date().toISOString() })
      .eq("id", activeLive.id)
      .eq("host_id", currentUserId);
    await leaveRoom();
    await refreshLives();
    setBusy(false);
    if (endError) setError("La vidéo est coupée, mais la clôture du direct a échoué. Actualise la page et réessaie.");
    else setNotice("Ton direct est terminé.");
  };

  const reportComment = async (comment: CommentItem) => {
    if (comment.user_id === currentUserId) return;
    const { error: reportError } = await supabase.from("content_reports").insert({
      reporter_id: currentUserId,
      reported_user_id: comment.user_id,
      content_type: "live_comment",
      content_id: comment.id,
      reason: "Commentaire inapproprié pendant un direct",
    });
    if (reportError) setError("Impossible d'envoyer le signalement pour le moment.");
    else setNotice("Merci. Le commentaire a été signalé à la modération SANNESS.");
  };

  const sendComment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeLive || !commentText.trim()) return;
    if (Date.now() - lastCommentAt.current < 2500) { setError("Attends un instant avant d'envoyer un autre commentaire."); return; }
    const text = commentText.trim().slice(0, 500);
    lastCommentAt.current = Date.now();
    setCommentText("");
    const { error: insertError } = await supabase.from("live_comments").insert({
      live_id: activeLive.id, user_id: currentUserId, text,
    });
    if (insertError) setError("Ton commentaire n'a pas pu être envoyé. Vérifie que le direct est toujours actif.");
  };

  const joinLive = async (live: LiveItem) => {
    if (!sdkReady) { setError("Le service vidéo est en cours de chargement."); return; }
    await connectToLive(live, "viewer");
  };

  return (
    <main style={styles.page}>
      <Script
        src="https://cdn.jsdelivr.net/npm/livekit-client@2.26.3/dist/livekit-client.umd.min.js"
        strategy="afterInteractive"
        onReady={() => setSdkReady(Boolean(window.LivekitClient))}
        onError={() => setError("Le lecteur vidéo n'a pas pu être chargé. Vérifie ta connexion puis actualise la page.")}
      />
      <div style={styles.wrap}>
        <header style={styles.header}>
          <Link href="/" style={styles.brand}>SANNESS</Link>
          <span style={styles.livePill}><i /> LIVE</span>
        </header>
        <section style={styles.intro}>
          <p style={styles.eyebrow}>SANNESS · EN DIRECT</p>
          <h1 style={{fontSize:"clamp(36px,6vw,58px)",lineHeight:1.04,letterSpacing:"-2px",margin:"0 0 14px"}}>Partage l’instant.<br /><span style={{color:"#70e6a8"}}>En temps réel.</span></h1>
          <p style={styles.subtitle}>Lance une diffusion vidéo, retrouve ta communauté et échange avec les spectateurs.</p>
        </section>

        {error && <p role="alert" style={styles.error}>{error}</p>}
        {notice && <p role="status" style={styles.notice}>{notice}</p>}

        {activeLive ? (
          <section style={styles.stage}>
            <div style={styles.stageTop}>
              <div><span style={styles.livePill}><i /> EN DIRECT</span><h2 style={{fontSize:22,margin:"9px 0 3px"}}>{activeLive.title}</h2><small style={{color:"#9db0a3"}}>{role === "host" ? "Ta diffusion" : "Diffusion en cours"}</small></div>
              {role === "host" ? (
                <button style={styles.endButton} onClick={endLive} disabled={busy}>Terminer le direct</button>
              ) : (
                <button style={styles.secondaryButton} onClick={leaveRoom} disabled={busy}>Quitter</button>
              )}
            </div>
            <div ref={videoRef} style={{...styles.videoStage, filter: "brightness(" + brightness + "%)"}}><div data-video-placeholder="true" style={styles.videoPlaceholder}>Connexion vidéo…</div></div>
            {role === "host" && (
              <div style={styles.cameraControls}>
                <button type="button" style={styles.secondaryButton} onClick={() => void switchCamera()} disabled={busy || cameraDevices.length < 2}>
                  Basculer caméra avant / arrière
                </button>
                <button type="button" style={{...styles.secondaryButton, borderColor: torchOn ? "#70e6a8" : "#3b5847", background: torchOn ? "#17452c" : "#14251b"}} onClick={() => void toggleTorch()} disabled={busy || !torchSupported} aria-pressed={torchOn} title={torchSupported ? (torchOn ? "Désactiver la lampe torche" : "Activer la lampe torche") : "Lampe torche non prise en charge par cette caméra"}>
                  {torchOn ? "Éteindre la lampe" : "Allumer la lampe"}{!torchSupported ? " (indisponible)" : ""}
                </button>
                <label style={styles.brightnessControl}>
                  <span>Luminosité de l’aperçu</span>
                  <input type="range" min="50" max="150" step="5" value={brightness}
                    onChange={(event) => setBrightness(Number(event.target.value))}
                    aria-label="Luminosité de l’aperçu vidéo" />
                  <output>{brightness}%</output>
                </label>
              </div>
            )}
            <div style={styles.chat}>
              <h3 style={{fontSize:17}}>Commentaires en direct</h3>
              <div style={styles.commentList} aria-live="polite">
                {comments.length === 0 ? <p style={styles.muted}>Les commentaires apparaîtront ici.</p> : comments.map((comment) => (
                  <p key={comment.id} style={styles.comment}><b>{comment.user_id === currentUserId ? "Toi" : "Membre " + comment.user_id.slice(0, 6)}</b><span style={{flex:1}}>{comment.text}</span>{comment.user_id !== currentUserId && <button type="button" onClick={() => void reportComment(comment)} style={{border:0,background:"transparent",color:"#e5a7b0",fontSize:11,cursor:"pointer"}}>Signaler</button>}</p>
                ))}
              </div>
              <form onSubmit={sendComment} style={styles.commentForm}>
                <input style={{flex:1,minWidth:0,padding:12,border:"1px solid #365442",borderRadius:10,background:"#08110c",color:"#fff"}} value={commentText} onChange={(event) => setCommentText(event.target.value)} maxLength={500} placeholder="Écris un commentaire…" aria-label="Commentaire" />
                <button type="submit" style={{padding:"10px 14px",border:0,borderRadius:10,background:"#5de69d",color:"#062112",fontWeight:800}} disabled={!commentText.trim()}>Envoyer</button>
              </form>
            </div>
          </section>
        ) : (
          <>
            <section style={styles.createCard}>
              <div><span style={styles.cardEyebrow}>POUR LES CRÉATEURS</span><h2 style={{fontSize:24,margin:"7px 0"}}>Commencer un direct</h2><p style={{color:"#9db0a3",margin:"0 0 10px"}}>Autorise l’accès à la caméra et au micro lorsque ton navigateur le demande.</p></div>
              <label htmlFor="live-title" style={{color:"#c6d4ca",fontSize:13,fontWeight:700}}>Titre du direct (facultatif)</label>
              <input id="live-title" style={{padding:13,border:"1px solid #365442",borderRadius:11,background:"#08110c",color:"#fff"}} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="Tu peux ajouter un titre, si tu veux" />
              <button style={styles.primaryButton} onClick={startLive} disabled={busy || !sdkReady}>
                {busy ? "Préparation…" : sdkReady ? "Démarrer mon direct" : "Chargement du service vidéo…"}
              </button>
              <small style={styles.hint}>Les directs sont réservés aux membres connectés. Pas de cadeaux ni de paiements dans cette première version.</small>
            </section>
            <section style={styles.listSection}>
              <div style={styles.listHeading}><div><p style={styles.eyebrow}>À REGARDER</p><h2 style={{fontSize:27,margin:0}}>Les directs en cours</h2></div><span style={{color:"#9fb3a5"}}>{lives.length} actif{lives.length > 1 ? "s" : ""}</span></div>
              {lives.length === 0 ? <div style={styles.empty}><div style={styles.emptyIcon}>◉</div><h3>Aucun direct pour le moment</h3><p>Quand un membre lancera une diffusion, elle apparaîtra ici.</p></div> :
                <div style={styles.liveGrid}>{lives.map((live) => (
                  <article key={live.id} style={styles.liveCard}>
                    <div style={styles.liveCardTop}><span style={styles.livePill}><i /> EN DIRECT</span><span style={styles.hostBadge}>HÔTE</span></div>
                    <h3 style={{fontSize:18,margin:"16px 0 5px"}}>{live.title}</h3>
                    <p style={{color:"#9db0a3",fontSize:13,margin:"0 0 6px"}}>{hostNames[live.host_id] || (live.host_id === currentUserId ? "Toi" : "Membre SANNESS")}</p>
                    <button style={styles.joinButton} onClick={() => joinLive(live)} disabled={busy || !sdkReady || live.host_id === currentUserId}>
                      {live.host_id === currentUserId ? "Ton direct" : "Rejoindre le direct"}
                    </button>
                  </article>
                ))}</div>}
            </section>
          </>
        )}
        <footer style={styles.footer}><Link href="/">Retour à SANNESS</Link><span>Respecte les autres membres. Les abus peuvent être signalés aux équipes de modération.</span></footer>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "radial-gradient(ellipse at 15% 0%, #163b2b 0%, #09110d 44%, #060908 100%)", color: "#f5faf6", padding: "22px 18px 60px" },
  wrap: { width: "100%", maxWidth: 1080, margin: "0 auto" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #294235", paddingBottom: 18 },
  brand: { color: "#72efae", fontSize: 18, fontWeight: 900, letterSpacing: 2, textDecoration: "none" },
  livePill: { display: "inline-flex", alignItems: "center", gap: 7, padding: "6px 10px", borderRadius: 999, background: "#4b1420", color: "#ffb9c4", fontSize: 10, fontWeight: 900, letterSpacing: 1 },
  intro: { padding: "42px 0 28px", maxWidth: 690 },
  eyebrow: { color: "#6ee7a8", fontSize: 11, fontWeight: 900, letterSpacing: 2, margin: "0 0 12px" },
  headerTitle: { fontSize: 42 },
  subtitle: { color: "#a9bdb0", lineHeight: 1.7, maxWidth: 570 },
  createCard: { padding: 24, border: "1px solid #2c4b3b", borderRadius: 20, background: "linear-gradient(145deg,#14271d,#0e1712)", display: "grid", gap: 12, maxWidth: 620 },
  cardEyebrow: { color: "#6ee7a8", fontSize: 10, fontWeight: 900, letterSpacing: 1.8 },
  createTitle: { fontSize: 24 },
  createCardP: { color: "#9db0a3" },
  createCardLabel: { color: "#c6d4ca", fontSize: 13, fontWeight: 700 },
  createCardInput: { padding: 13, border: "1px solid #365442", borderRadius: 11, background: "#08110c", color: "#fff" },
  primaryButton: { border: 0, borderRadius: 11, padding: "14px 18px", background: "#5de69d", color: "#062112", fontWeight: 900, cursor: "pointer" },
  hint: { color: "#8fa497", fontSize: 11, lineHeight: 1.6 },
  listSection: { marginTop: 46 },
  listHeading: { display: "flex", justifyContent: "space-between", alignItems: "end", gap: 15, marginBottom: 16 },
  listHeadingCount: { color: "#9fb3a5" },
  liveGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,250px),1fr))", gap: 14 },
  liveCard: { padding: 19, borderRadius: 17, border: "1px solid #294235", background: "#0f1a13" },
  liveCardTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  hostBadge: { color: "#9eb3a4", fontSize: 9, letterSpacing: 1 },
  joinButton: { width: "100%", padding: 12, marginTop: 12, border: "1px solid #4e956b", borderRadius: 10, color: "#b8f5d0", background: "#143321", fontWeight: 800, cursor: "pointer" },
  empty: { padding: "35px 20px", textAlign: "center", border: "1px dashed #365442", borderRadius: 17, color: "#a8b9ae" },
  emptyIcon: { color: "#6ee7a8", fontSize: 28 },
  stage: { border: "1px solid #2c4b3b", borderRadius: 20, overflow: "hidden", background: "#0d1711", padding: 18 },
  stageTop: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, paddingBottom: 15 },
  secondaryButton: { padding: "9px 14px", borderRadius: 10, border: "1px solid #3b5847", background: "#14251b", color: "#d9e7dd", cursor: "pointer" },
  videoStage: { minHeight: 260, aspectRatio: "16 / 9", display: "grid", placeItems: "center", background: "#020403", borderRadius: 14, overflow: "hidden" },
  videoPlaceholder: { color: "#799083", padding: 20 },
  videoStageFullscreen: { position: "fixed", inset: 0, zIndex: 9999, width: "100vw", height: "100dvh", minHeight: "100dvh", aspectRatio: "auto", borderRadius: 0, margin: 0 },
  cameraControls: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14, padding: "14px 2px 2px" },
  brightnessControl: { display: "flex", alignItems: "center", gap: 10, flex: "1 1 260px", color: "#c6d4ca", fontSize: 12 },
  chat: { marginTop: 18, borderTop: "1px solid #294235", paddingTop: 15 },
  commentList: { maxHeight: 250, overflowY: "auto", display: "grid", gap: 8, padding: "8px 0" },
  muted: { color: "#8fa497", fontSize: 13 },
  comment: { margin: 0, display: "flex", gap: 9, color: "#cddbd1", fontSize: 13, lineHeight: 1.5 },
  commentForm: { display: "flex", gap: 8 },
  commentInput: { flex: 1, minWidth: 0, padding: 12, border: "1px solid #365442", borderRadius: 10, background: "#08110c", color: "#fff" },
  commentButton: { padding: "10px 14px", border: 0, borderRadius: 10, background: "#5de69d", color: "#062112", fontWeight: 800 },
  endButton: { marginTop: 18, width: "100%", padding: 13, border: "1px solid #a34355", borderRadius: 11, background: "#461b25", color: "#ffd5dc", fontWeight: 900, cursor: "pointer" },
  error: { padding: 12, border: "1px solid #9e3c4d", borderRadius: 10, color: "#ffc0c9", background: "#30141a" },
  notice: { padding: 12, border: "1px solid #376c4b", borderRadius: 10, color: "#bdf5cf", background: "#10271a" },
  footer: { display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", paddingTop: 40, color: "#82978a", fontSize: 11 },
};
