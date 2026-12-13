"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Alert, Badge, Button, Switch } from "@/admin/ui";
import { AlertCircle, Check, Copy, Disc3, ExternalLink, RefreshCw, Unlink } from "lucide-react";
import { useEffect, useState } from "react";

interface SpotifyDiagnosticPayload {
  state:
    | "not-configured"
    | "not-connected"
    | "disabled"
    | "token-error"
    | "api-error"
    | "idle"
    | "playing";
  detail?: string;
  track?: { title: string; artist: string };
}

interface SpotifyStatusPayload {
  configured: boolean;
  connected: boolean;
  displayName: string | null;
  connectedAt: string | null;
  enabled: boolean;
  redirectUri: string;
  diagnostic?: SpotifyDiagnosticPayload;
}

export function SpotifyConnectCard() {
  const { language } = useI18n();
  const isId = language === "id";

  const [status, setStatus] = useState<SpotifyStatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [probeMessage, setProbeMessage] = useState<{
    kind: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [copiedUri, setCopiedUri] = useState(false);
  const [callbackBanner, setCallbackBanner] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const loadStatus = async () => {
    try {
      const res = await fetch("/api/admin/spotify", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as SpotifyStatusPayload;
        setStatus(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const sp = params.get("spotify");
      if (sp === "connected") {
        setCallbackBanner({
          kind: "success",
          text: isId
            ? "Spotify berhasil dihubungkan! Widget akan muncul otomatis saat kamu memutar musik."
            : "Spotify connected! The widget will appear automatically whenever you play music.",
        });
      } else if (sp) {
        const errorMap: Record<string, { id: string; en: string }> = {
          "missing-env": {
            id: "SPOTIFY_CLIENT_ID dan SPOTIFY_CLIENT_SECRET belum diisi di .env.local.",
            en: "SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET are missing in .env.local.",
          },
          denied: {
            id: "Otorisasi Spotify dibatalkan.",
            en: "Spotify authorization was cancelled.",
          },
          "invalid-state": {
            id: "Sesi OAuth tidak valid atau kadaluarsa. Coba klik Hubungkan lagi.",
            en: "OAuth session expired or invalid. Please try connecting again.",
          },
          "no-refresh-token": {
            id: "Spotify tidak mengembalikan refresh token. Coba hubungkan ulang.",
            en: "Spotify did not return a refresh token. Please reconnect.",
          },
          error: {
            id: "Gagal menukar token Spotify. Pastikan Redirect URI di Spotify Dashboard sama persis.",
            en: "Failed exchanging Spotify token. Verify the Redirect URI matches your Spotify Dashboard.",
          },
        };
        const msg = errorMap[sp] ?? errorMap.error;
        setCallbackBanner({
          kind: "error",
          text: isId ? msg.id : msg.en,
        });
      }
    }
  }, [isId]);

  const handleToggle = async (checked: boolean) => {
    if (!status || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/spotify", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: checked }),
      });
      if (res.ok) {
        setStatus((prev) => (prev ? { ...prev, enabled: checked } : prev));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/spotify", { method: "DELETE" });
      if (res.ok) {
        setStatus((prev) =>
          prev
            ? { ...prev, connected: false, displayName: null, connectedAt: null, enabled: false }
            : prev,
        );
        setCallbackBanner(null);
        setProbeMessage(null);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleTestLive = async () => {
    if (testing) return;
    setTesting(true);
    setProbeMessage(null);
    try {
      const res = await fetch("/api/admin/spotify?probe=1", { cache: "no-store" });
      if (!res.ok) {
        setProbeMessage({
          kind: "error",
          text: isId ? `Gagal mengecek status (HTTP ${res.status}).` : `Status check failed (HTTP ${res.status}).`,
        });
        return;
      }
      const data = (await res.json()) as SpotifyStatusPayload;
      setStatus(data);
      const diag = data.diagnostic;
      if (!diag) return;

      switch (diag.state) {
        case "playing":
          setProbeMessage({
            kind: "success",
            text: isId
              ? `Terdeteksi sedang diputar: ${diag.track?.title ?? ""} — ${diag.track?.artist ?? ""}`
              : `Currently playing detected: ${diag.track?.title ?? ""} — ${diag.track?.artist ?? ""}`,
          });
          break;
        case "idle":
          setProbeMessage({
            kind: "info",
            text: isId
              ? `Terhubung, tapi Spotify tidak melaporkan musik aktif (${diag.detail ?? "204"}). Pastikan lagu sedang diputar (tidak pause) dan Private Session di Spotify mati.`
              : `Connected, but Spotify reports no active playback (${diag.detail ?? "204"}). Make sure a track is actively playing and Private Session is off.`,
          });
          break;
        case "disabled":
          setProbeMessage({
            kind: "info",
            text: isId
              ? "Widget sedang disembunyikan (toggle Tampil nonaktif)."
              : "Widget is currently hidden (Visible toggle is off).",
          });
          break;
        case "token-error":
          setProbeMessage({
            kind: "error",
            text: isId
              ? `Token Spotify ditolak (${diag.detail ?? "error"}). Klik "Hubungkan ulang Spotify".`
              : `Spotify token rejected (${diag.detail ?? "error"}). Click "Reconnect Spotify".`,
          });
          break;
        case "api-error":
          setProbeMessage({
            kind: "error",
            text: isId
              ? `Spotify API mengembalikan error (${diag.detail ?? "error"}). Jika 403, pastikan akun Spotify kamu terdaftar di User Management pada Spotify Developer Dashboard.`
              : `Spotify API returned an error (${diag.detail ?? "error"}). If 403, verify your account is listed under User Management in Spotify Developer Dashboard.`,
          });
          break;
        default:
          setProbeMessage({
            kind: "info",
            text: isId ? "Spotify belum terhubung." : "Spotify is not connected yet.",
          });
      }
    } finally {
      setTesting(false);
    }
  };

  const copyRedirectUri = async () => {
    if (!status?.redirectUri) return;
    try {
      await navigator.clipboard.writeText(status.redirectUri);
      setCopiedUri(true);
      window.setTimeout(() => setCopiedUri(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="sa-stack-sm"
      style={{
        padding: 12,
        border: "1px solid var(--sa-border)",
        borderRadius: "var(--sa-radius-md)",
      }}
    >
      <div className="sa-row-between" style={{ gap: 10 }}>
        <div className="sa-row" style={{ gap: 8 }}>
          <Disc3 size={16} />
          <span className="sa-label" style={{ margin: 0 }}>
            {isId ? "Spotify Now Playing (OAuth)" : "Spotify Now Playing (OAuth)"}
          </span>
          {!loading && status && (
            <Badge variant={status.connected ? "success" : "secondary"}>
              {status.connected
                ? isId
                  ? `Terhubung${status.displayName ? ` · ${status.displayName}` : ""}`
                  : `Connected${status.displayName ? ` · ${status.displayName}` : ""}`
                : status.configured
                  ? isId
                    ? "Belum terhubung"
                    : "Not connected"
                  : isId
                    ? "Perlu .env"
                    : "Needs .env"}
            </Badge>
          )}
        </div>

        {status?.connected && (
          <div className="sa-row" style={{ gap: 8 }}>
            <span className="sa-text-xs sa-muted">
              {status.enabled ? (isId ? "Tampil" : "Visible") : isId ? "Sembunyi" : "Hidden"}
            </span>
            <Switch
              checked={status.enabled}
              label="Spotify Now Playing"
              onCheckedChange={handleToggle}
            />
          </div>
        )}
      </div>

      <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
        {isId
          ? "Menampilkan pill musik di atas bagian About hanya saat kamu sedang memutar lagu di Spotify. Jika tidak memutar musik, widget otomatis hilang."
          : "Displays a compact music pill above the About section only while you are actively playing a track on Spotify. Automatically hidden when idle."}
      </p>

      {callbackBanner && (
        <Alert
          variant={callbackBanner.kind === "error" ? "destructive" : "default"}
          icon={callbackBanner.kind === "error" ? <AlertCircle /> : <Check />}
        >
          <span>{callbackBanner.text}</span>
        </Alert>
      )}

      {probeMessage && (
        <Alert
          variant={probeMessage.kind === "error" ? "destructive" : "default"}
          icon={probeMessage.kind === "error" ? <AlertCircle /> : <Check />}
        >
          <span>{probeMessage.text}</span>
        </Alert>
      )}

      {status && (
        <div className="sa-stack-sm" style={{ paddingTop: 4 }}>
          <div
            className="sa-row-between"
            style={{
              gap: 8,
              padding: "6px 10px",
              borderRadius: "var(--sa-radius-sm)",
              background: "var(--sa-muted)",
              fontSize: 12,
            }}
          >
            <div style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>
              <span className="sa-muted">Redirect URI: </span>
              <code style={{ fontFamily: "var(--font-mono, monospace)", fontSize: 11.5 }}>
                {status.redirectUri}
              </code>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={copyRedirectUri}
              style={{ height: 26, padding: "0 8px", flexShrink: 0 }}
            >
              {copiedUri ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedUri ? (isId ? "Tersalin" : "Copied") : isId ? "Salin" : "Copy"}</span>
            </Button>
          </div>

          {!status.configured && (
            <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
              {isId
                ? "Tambahkan SPOTIFY_CLIENT_ID dan SPOTIFY_CLIENT_SECRET dari Spotify Developer Dashboard ke .env.local lalu restart server."
                : "Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET from the Spotify Developer Dashboard to .env.local, then restart the server."}
            </p>
          )}

          <div className="sa-row-wrap" style={{ gap: 8 }}>
            <Button
              size="sm"
              variant={status.connected ? "outline" : "default"}
              disabled={!status.configured || busy}
              onClick={() => {
                window.location.href = "/api/admin/spotify/connect";
              }}
            >
              <ExternalLink size={14} />
              <span>
                {status.connected
                  ? isId
                    ? "Hubungkan ulang Spotify"
                    : "Reconnect Spotify"
                  : isId
                    ? "Hubungkan Spotify"
                    : "Connect Spotify"}
              </span>
            </Button>

            {status.connected && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy || testing}
                  onClick={handleTestLive}
                >
                  <RefreshCw size={14} className={testing ? "sa-spin" : undefined} />
                  <span>{isId ? "Cek status live" : "Test live status"}</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  style={{ color: "var(--sa-destructive)" }}
                  onClick={handleDisconnect}
                >
                  <Unlink size={14} />
                  <span>{isId ? "Putuskan" : "Disconnect"}</span>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
