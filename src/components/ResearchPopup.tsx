"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { RESEARCH_QS } from "@/lib/data";
import * as T from "@/lib/tokens";

const { NAVY, BD, FBD, SOFT, MUTED, INK2, GREEN_B, P, D, M } = T;

/** Short research questions that pop up (like Claude's feedback prompt). Answers are saved anonymously. */
export function ResearchPopup({ context = "", storageKey = "zeon_rq_done" }: { context?: string; storageKey?: string }) {
  const [i, setI] = useState(0);
  const [hidden, setHidden] = useState(true);
  useEffect(() => { try { if (!localStorage.getItem(storageKey)) setHidden(false); } catch { setHidden(false); } }, [storageKey]);
  if (hidden) return null;
  const close = () => { setHidden(true); try { localStorage.setItem(storageKey, "1"); } catch { /* ignore */ } };
  const answer = (q: string, a: string | null) => {
    if (a) fetch("/api/research", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, answer: a, context }) }).catch(() => {});
    const n = i + 1;
    setI(n);
    if (n >= RESEARCH_QS.length) { try { localStorage.setItem(storageKey, "1"); } catch { /* ignore */ } }
  };
  const done = i >= RESEARCH_QS.length;
  return (
    <div className="zpopup">
      <div role="dialog" aria-label="Quick research question" style={{ width: "100%", background: "#FFFFFF", border: `1px solid ${BD}`, borderRadius: 16, boxShadow: "0 16px 44px rgba(16,31,57,.18)", padding: "14px 16px 12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, font: `600 12.5px ${D}`, color: NAVY }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/zeon-mark.png" alt="" style={{ width: 18, height: 18, objectFit: "contain" }} />Help shape ZEON
          </span>
          <button type="button" aria-label="Close research question" onClick={close} style={{ width: 30, height: 30, borderRadius: 999, border: 0, background: SOFT, display: "grid", placeItems: "center" }}><Icon name="x" size={14} color={NAVY} /></button>
        </div>
        {!done ? (
          <>
            <div style={{ font: `500 10.5px ${M}`, letterSpacing: ".1em", color: MUTED, marginBottom: 6 }}>QUESTION {i + 1} OF {RESEARCH_QS.length}</div>
            <div style={{ font: `600 14.5px/1.4 ${P}`, color: NAVY, marginBottom: 12 }}>{RESEARCH_QS[i][0]}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {RESEARCH_QS[i][1].map((o) => (
                <button key={o} type="button" onClick={() => answer(RESEARCH_QS[i][0], o)} style={{ font: `500 12.5px ${D}`, color: NAVY, background: "#FFFFFF", border: `1px solid ${FBD}`, borderRadius: 999, padding: "8px 13px", minHeight: 36 }}>{o}</button>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
              <span style={{ font: `400 11px ${D}`, color: MUTED }}>Anonymous · 10 seconds</span>
              <button type="button" onClick={() => answer(RESEARCH_QS[i][0], null)} style={{ font: `600 12px ${D}`, color: INK2, background: "transparent", border: 0, padding: "8px 4px" }}>Skip</button>
            </div>
          </>
        ) : (
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <Icon name="check" size={18} color={GREEN_B} sw={2.5} />
            <div>
              <div style={{ font: `600 14px ${P}`, color: NAVY, marginBottom: 4 }}>Thank you!</div>
              <div style={{ font: `400 12.5px/1.5 ${D}`, color: INK2, marginBottom: 10 }}>Your answers go into ZEON’s end-user research and help us build better scrubs.</div>
              <Link href="/voh" style={{ font: `600 12px ${D}` }}>Take the full Voice of Healthcare conversation</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
