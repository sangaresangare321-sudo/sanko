"use client";

import { useCallback, useEffect, useState } from "react";

type ReleaseInfo = { version: string; commit: string };
const CHECK_INTERVAL_MS = 60_000;

export default function BuildVersion() {
  const version = process.env.NEXT_PUBLIC_APP_VERSION || "local";
  const commit = process.env.NEXT_PUBLIC_COMMIT_SHA || "development";
  const [update, setUpdate] = useState<ReleaseInfo | null>(null);
  const [checking, setChecking] = useState(false);

  const checkForUpdate = useCallback(async () => {
    if (document.visibilityState === "hidden") return;
    setChecking(true);
    try {
      const response = await fetch("/api/version", {
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
      });
      if (!response.ok) return;
      const latest = (await response.json()) as ReleaseInfo;
      if (
        typeof latest.commit === "string" &&
        latest.commit !== commit &&
        latest.commit !== "development"
      ) {
        setUpdate(latest);
      } else if (latest.commit === commit) {
        setUpdate(null);
      }
    } catch {
      // A temporary network failure must never interrupt the user's session.
    } finally {
      setChecking(false);
    }
  }, [commit]);

  useEffect(() => {
    void checkForUpdate();
    const interval = window.setInterval(() => void checkForUpdate(), CHECK_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void checkForUpdate();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [checkForUpdate]);

  return (
    <>
      <div
        className="build-version"
        data-build-version={version}
        data-build-commit={commit}
        title={`Version SANNESS ${version} — commit ${commit}`}
        aria-label={`Version SANNESS ${version}, commit ${commit.slice(0, 7)}`}
      >
        SANNESS · v{version} · {commit.slice(0, 7)}
      </div>

      {update && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="sanko-update-title"
          aria-describedby="sanko-update-description"
          style={styles.backdrop}
        >
          <section style={styles.panel}>
            <div style={styles.icon} aria-hidden="true">↻</div>
            <p style={styles.eyebrow}>SANNESS · MISE À JOUR</p>
            <h2 id="sanko-update-title" style={styles.title}>
              Une nouvelle version est disponible
            </h2>
            <p id="sanko-update-description" style={styles.copy}>
              Une nouvelle version de SANNESS est prête. Actualisez la page pour la charger.
              Cette action ne télécharge ni n’installe d’application Android.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={styles.primary}
            >
              Actualiser SANNESS
            </button>
            <p style={styles.note}>
              Version actuelle : {version} · Nouvelle version : {update.version}. Aucune réinstallation n’est nécessaire.
            </p>
          </section>
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {checking ? "Vérification des mises à jour" : ""}
      </span>
    </>
  );
}

const styles: Record<string, React.CSSProperties> = {
  backdrop: {
    position: "fixed",
    inset: 0,
    zIndex: 2000,
    display: "grid",
    placeItems: "center",
    padding: 20,
    background: "rgba(0, 0, 0, .78)",
    backdropFilter: "blur(8px)",
  },
  panel: {
    width: "min(100%, 440px)",
    padding: 28,
    border: "1px solid #31513e",
    borderRadius: 22,
    background: "#101914",
    color: "#f1f6f2",
    boxShadow: "0 24px 90px #000b",
    textAlign: "center",
  },
  icon: {
    width: 54,
    height: 54,
    margin: "0 auto 16px",
    display: "grid",
    placeItems: "center",
    borderRadius: 17,
    background: "#173b29",
    color: "#42d995",
    fontSize: 32,
    fontWeight: 800,
  },
  eyebrow: { color: "#42d995", fontSize: 10, fontWeight: 800, letterSpacing: 2 },
  title: { margin: "10px 0", fontSize: 23, lineHeight: 1.2 },
  copy: { color: "#aebbb2", fontSize: 13, lineHeight: 1.65 },
  primary: {
    width: "100%",
    marginTop: 14,
    padding: "13px 16px",
    border: 0,
    borderRadius: 11,
    background: "#20d58a",
    color: "#062014",
    fontSize: 13,
    fontWeight: 850,
    cursor: "pointer",
  },
  note: { margin: "13px 0 0", color: "#829187", fontSize: 10 },
};
