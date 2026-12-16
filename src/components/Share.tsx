"use client";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, FBD, BLUE_S, INK2, P, D, M } = T;

export function useOrigin() {
  const [o, setO] = useState(process.env.NEXT_PUBLIC_SITE_URL || "");
  useEffect(() => { if (!process.env.NEXT_PUBLIC_SITE_URL) setO(window.location.origin); }, []);
  return o;
}

export function CopyButton({ text, label = "Copy", kind = "navy", style }: { text: string; label?: string; kind?: "navy" | "blue"; style?: React.CSSProperties }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(text); } catch { /* ignore */ } setDone(true); setTimeout(() => setDone(false), 2500); }}
      style={{ display: "inline-flex", alignItems: "center", gap: 7, font: `600 12px ${D}`, color: "#fff", background: kind === "blue" ? BLUE : NAVY, border: 0, borderRadius: 999, padding: "7px 12px", minHeight: 34, whiteSpace: "nowrap", ...style }}>
      {done ? <><Icon name="check" size={14} color="#fff" sw={3} />Copied</> : label}
    </button>
  );
}

export function VohShare({ title = "Share the Voice of Healthcare page", sub = "This link opens the Voice of Healthcare page directly. Send it to colleagues, class groups or your team.", mb = 18, dark = false }: { title?: string; sub?: string; mb?: number; dark?: boolean }) {
  const origin = useOrigin();
  const url = `${origin}/voh`;
  const [copied, setCopied] = useState(false);
  const wa = "https://wa.me/?text=" + encodeURIComponent("Your shift. Your scrubs. Your voice. Take part in ZEON’s Voice of Healthcare research — one 25–30 minute conversation about your workwear: " + url);
  const [bg, bd, tc, sc] = dark ? [NAVY, "rgba(255,255,255,.16)", "#FFFFFF", "rgba(255,255,255,.72)"] : ["#FFFFFF", BD, NAVY, INK2];
  return (
    <div style={{ background: bg, border: `1px solid ${bd}`, borderRadius: 16, padding: "18px 20px", marginBottom: mb }}>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
        <span style={{ width: 40, height: 40, borderRadius: 11, background: dark ? "rgba(206,165,97,.16)" : BLUE_S, display: "grid", placeItems: "center", flex: "none" }}><Icon name="link" size={20} color={dark ? T.GOLD : BLUE} /></span>
        <div style={{ minWidth: 0 }}>
          <div style={{ font: `600 15px ${P}`, color: tc }}>{title}</div>
          <div style={{ font: `400 12.5px/1.5 ${D}`, color: sc, marginTop: 2 }}>{sub}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "stretch" }}>
        <input readOnly aria-label="Shareable link to the Voice of Healthcare page" value={url}
          style={{ flex: "1 1 240px", minWidth: 0, border: `1px solid ${FBD}`, borderRadius: 10, padding: "0 12px", minHeight: 44, font: `400 12.5px ${M}`, color: NAVY, background: "#F7F9FC" }} />
        <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(url); } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 2500); }}
          style={{ display: "inline-flex", alignItems: "center", gap: 7, font: `600 13px ${D}`, color: "#FFFFFF", background: BLUE, border: 0, borderRadius: 10, padding: "0 16px", minHeight: 44, whiteSpace: "nowrap" }}>
          {copied ? <><Icon name="check" size={16} color="#fff" sw={3} />Copied</> : <><Icon name="copy" size={16} color="#fff" />Copy link</>}
        </button>
        <a href={wa} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 7, font: `600 13px ${D}`, color: "#FFFFFF", background: T.WA_GREEN, borderRadius: 10, padding: "0 16px", minHeight: 44, whiteSpace: "nowrap" }}><Icon name="chat" size={15} color="#fff" /> Share on WhatsApp</a>
      </div>
    </div>
  );
}

/** Invite link box with copy + WhatsApp/email share. */
export function InviteLink({ path, label = "Invite link", waText }: { path: string; label?: string; waText: string }) {
  const origin = useOrigin();
  const url = origin + path;
  return (
    <div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", border: `1px solid ${FBD}`, borderRadius: 10, padding: "8px 8px 8px 12px", margin: "14px 0 12px", background: T.ROW }}>
        <Icon name="link" size={16} color={T.MUTED} />
        <a href={path} aria-label={label} style={{ flex: 1, minWidth: 0, font: `400 12.5px ${M}`, color: BLUE, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textDecoration: "underline" }}>{url}</a>
        <CopyButton text={url} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <a href={"https://wa.me/?text=" + encodeURIComponent(waText + " " + url)} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 7, font: `600 12.5px ${D}`, color: "#fff", background: T.WA_GREEN, borderRadius: 999, padding: "9px 16px", minHeight: 40 }}>Share on WhatsApp</a>
        <a href={`mailto:?subject=${encodeURIComponent("Your ZEON uniform order")}&body=${encodeURIComponent(waText + " " + url)}`} style={{ display: "inline-flex", alignItems: "center", gap: 7, font: `600 12.5px ${D}`, color: NAVY, background: "#fff", border: "1px solid #C9D1DE", borderRadius: 999, padding: "9px 16px", minHeight: 40 }}>Email invite</a>
        <a href={path} style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `600 12px ${D}`, color: BLUE, padding: "9px 4px" }}>Open the member link <Icon name="arrow" size={14} color={BLUE} /></a>
      </div>
    </div>
  );
}
