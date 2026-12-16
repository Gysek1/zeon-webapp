"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, FBD, D, P } = T;
type Msg = { role: "user" | "assistant"; content: string };

const GREETING = "Hi, I’m Kemi, ZEON’s AI assistant. I’m here 24/7, even when the team is offline — ask about styles, sizes, prices or your order.";

export function Floating() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [human, setHuman] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = () => setOpen(true);
    window.addEventListener("zeon:kemi", h);
    return () => window.removeEventListener("zeon:kemi", h);
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [msgs, busy, human]);

  if (path?.startsWith("/voh/live")) return null;

  async function send(q?: string) {
    const content = (q ?? text).trim();
    if (!content || busy) return;
    const next = [...msgs, { role: "user" as const, content }];
    setMsgs(next); setText(""); setBusy(true);
    try {
      const r = await fetch("/api/kemi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next, page: path }) });
      const j = await r.json();
      setMsgs([...next, { role: "assistant", content: j.reply || j.error || "Sorry — I couldn’t answer that just now. Please try WhatsApp." }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: "I can’t reach the server right now. Please message ZEON on WhatsApp." }]);
    } finally { setBusy(false); }
  }

  async function askHuman() {
    setHuman(true);
    try { await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "human_chat", message: msgs.map((m) => `${m.role}: ${m.content}`).join("\n").slice(0, 4000), page: path }) }); } catch { /* best effort */ }
  }

  const bubble = (m: Msg, i: number) => (
    <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "88%", background: m.role === "user" ? BLUE : "#FFFFFF", color: m.role === "user" ? "#fff" : NAVY, border: m.role === "user" ? 0 : `1px solid ${BD}`, borderRadius: m.role === "user" ? "14px 4px 14px 14px" : "4px 14px 14px 14px", padding: "10px 12px", font: `400 13px/1.5 ${D}`, whiteSpace: "pre-wrap" }}>{m.content}</div>
  );

  return (
    <div className="zfloat">
      {open ? (
        <div role="dialog" aria-label="Kemi, ZEON’s AI assistant" style={{ width: 340, maxWidth: "calc(100vw - 48px)", background: "#FFFFFF", border: `1px solid ${BD}`, borderRadius: 18, overflow: "hidden", boxShadow: "0 18px 50px rgba(16,31,57,.18)" }}>
          <div style={{ background: NAVY, padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/kemi.png" alt="" style={{ width: 26, height: 26, objectFit: "contain" }} />
              <div>
                <div style={{ font: `600 13.5px ${P}`, color: "#fff" }}>Kemi</div>
                <div style={{ font: `400 11px ${D}`, color: "rgba(255,255,255,.7)" }}>ZEON’s AI assistant · online 24/7</div>
              </div>
            </div>
            <button type="button" aria-label="Close Kemi" onClick={() => setOpen(false)} style={{ width: 34, height: 34, borderRadius: 999, border: 0, background: "rgba(255,255,255,.12)", color: "#fff", display: "grid", placeItems: "center" }}><Icon name="x" size={16} color="#fff" /></button>
          </div>
          <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, background: "#F7F9FC", maxHeight: "min(420px, 55vh)", overflowY: "auto" }}>
            {bubble({ role: "assistant", content: GREETING }, -1)}
            {msgs.length === 0 ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {[["Suggest a style", "/start"], ["Help me choose my size", "/sizing"], ["Track my order", "/track"]].map(([l, h]) => (
                  <Link key={l} href={h} onClick={() => setOpen(false)} style={{ font: `500 12px ${D}`, color: NAVY, background: "#FFFFFF", border: `1px solid ${FBD}`, padding: "8px 12px", borderRadius: 999 }}>{l}</Link>
                ))}
                <button type="button" onClick={askHuman} style={{ font: `600 12px ${D}`, color: "#FFFFFF", background: NAVY, border: 0, padding: "9px 13px", borderRadius: 999 }}>Talk to a person</button>
              </div>
            ) : null}
            {msgs.map(bubble)}
            {busy ? <div style={{ alignSelf: "flex-start", font: `400 12.5px ${D}`, color: T.MUTED, display: "flex", gap: 8, alignItems: "center" }}><span className="zspin" /> Kemi is typing…</div> : null}
            {human ? (
              <div style={{ alignSelf: "flex-start", maxWidth: "88%", background: "#F5F8FF", border: "1px solid #D8E5FF", borderRadius: "4px 14px 14px 14px", padding: "10px 12px", font: `400 13px/1.5 ${D}`, color: NAVY }}>
                A Customer Experience Specialist has been notified and will reply as soon as possible. Prefer WhatsApp? <a href={T.WA_LINK} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600 }}>Continue with a ZEON sales agent</a>.
              </div>
            ) : msgs.length > 0 ? (
              <button type="button" onClick={askHuman} style={{ alignSelf: "flex-start", font: `600 12px ${D}`, color: NAVY, background: "#fff", border: `1px solid ${FBD}`, padding: "7px 12px", borderRadius: 999 }}>Talk to a person</button>
            ) : null}
            <div ref={endRef} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} style={{ display: "flex", gap: 8, padding: 12, borderTop: `1px solid ${BD}` }}>
            <input aria-label="Message Kemi" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask Kemi…" maxLength={1500}
              style={{ flex: 1, minWidth: 0, border: `1px solid ${FBD}`, borderRadius: 999, padding: "10px 14px", font: `400 13px ${D}` }} />
            <button type="submit" aria-label="Send" disabled={busy} style={{ width: 40, height: 40, borderRadius: 999, border: 0, background: BLUE, color: "#fff", display: "grid", placeItems: "center", opacity: busy ? 0.6 : 1 }}><Icon name="arrow" size={16} color="#fff" /></button>
          </form>
        </div>
      ) : null}
      <a href={T.WA_LINK} target="_blank" rel="noopener noreferrer" aria-label="Chat with ZEON on WhatsApp" style={{ width: 54, height: 54, borderRadius: 999, background: T.WA_GREEN, display: "grid", placeItems: "center", boxShadow: "0 8px 22px rgba(30,158,79,.35)" }}><Icon name="phone" size={24} color="#fff" /></a>
      <button type="button" aria-label="Ask Kemi, ZEON’s AI assistant" aria-expanded={open} onClick={() => setOpen(!open)} style={{ width: 54, height: 54, borderRadius: 999, border: 0, background: NAVY, display: "grid", placeItems: "center", boxShadow: "0 8px 22px rgba(16,31,57,.3)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/kemi.png" alt="" style={{ width: 28, height: 28, objectFit: "contain" }} />
      </button>
    </div>
  );
}

/** Button that opens Kemi from anywhere. */
export function AskKemi({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <button type="button" onClick={() => window.dispatchEvent(new Event("zeon:kemi"))} style={style}>{children}</button>;
}
