import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { Card, H3, Small, A, Mono } from "./ui";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, GREEN_B, MUTED, ROW, INK2, P, D, M } = T;

export function TrackBand({ title, sub, pid, pay, eta, extra }: { title: string; sub: string; pid: string; pay: string; eta: string; extra?: ReactNode }) {
  return (
    <div style={{ background: NAVY, borderRadius: 16, padding: "20px 22px", color: "#fff", marginBottom: 14 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}><Mono color={T.GOLD} size="11px">Production tracker</Mono>{extra}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ minWidth: 0 }}><div style={{ font: `600 19px ${P}`, color: "#fff" }}>{title}</div><div style={{ font: `400 12.5px ${D}`, color: "rgba(255,255,255,.7)", marginTop: 3 }}>{sub}</div></div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 22 }}>
          {[["PRODUCT ID", pid, T.GOLD], ["PAYMENT", pay, "#fff"], ["ETA", eta, "#fff"]].map(([a, b, c]) => (
            <div key={a}><div style={{ font: `500 10px ${M}`, letterSpacing: ".1em", color: "rgba(255,255,255,.55)" }}>{a}</div><div style={{ font: `600 13.5px ${D}`, color: c, marginTop: 3 }}>{b}</div></div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Stage dots with times. `cur` is the stage now in progress; stages before it are done. */
export function TrackLine({ stages, cur, times }: { stages: string[]; cur: number; times: Record<number, string> }) {
  return (
    <div style={{ overflowX: "auto", background: "#FFFFFF", border: `1px solid ${BD}`, borderRadius: 16, padding: "18px 20px", marginBottom: 18 }}>
      <div style={{ display: "flex", gap: 4, minWidth: stages.length * 96 }}>
        {stages.map((s, i) => {
          const done = i < cur, now = i === cur;
          const col = done ? GREEN_B : now ? BLUE : BD;
          return (
            <div key={s} style={{ flex: 1, minWidth: 0 }}>
              <div style={{ position: "relative", height: 22, marginBottom: 8 }}>
                <div style={{ position: "absolute", top: 9, left: 0, right: 0, height: 4, background: col, borderRadius: 999 }} />
                <span style={{ position: "absolute", left: 0, top: 2, width: 18, height: 18, borderRadius: 999, background: done ? GREEN_B : now ? BLUE : "#FFFFFF", border: `2px solid ${col}`, display: "grid", placeItems: "center" }}>
                  {done ? <Icon name="check" size={10} color="#fff" sw={3.5} /> : null}
                </span>
              </div>
              <div style={{ font: `${now ? 600 : 500} 12px ${D}`, color: done ? NAVY : now ? BLUE : MUTED, paddingRight: 6 }}>{s}</div>
              <div style={{ font: `400 11px ${D}`, color: MUTED, marginTop: 2 }}>{times[i] || ""}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Events({ items }: { items: [string, string, string, string][] }) {
  return (
    <>
      {items.map(([ic, c, t, d], i) => (
        <div key={i} style={{ display: "flex", gap: 12, padding: "11px 0", borderBottom: "1px solid #F2F5F9" }}>
          <span style={{ width: 32, height: 32, borderRadius: 9, background: ROW, display: "grid", placeItems: "center", flex: "none" }}><Icon name={ic} size={17} color={c} /></span>
          <div style={{ minWidth: 0 }}><div style={{ font: `600 13.5px ${D}`, color: NAVY }}>{t}</div><Small>{d}</Small></div>
        </div>
      ))}
    </>
  );
}

export function KemiNote({ msg }: { msg: string }) {
  return (
    <Card pad="20px 22px" style={{ marginBottom: 16 }}>
      <H3>Stage notifications</H3>
      <Small>Through Kemi (ZEON’s AI assistant, 24/7), email and WhatsApp.</Small>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start", background: ROW, borderRadius: 12, padding: "12px 14px", marginTop: 12 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/zeon-mark.png" alt="" style={{ width: 22, height: 22, objectFit: "contain", flex: "none" }} />
        <div><div style={{ font: `600 12.5px ${D}`, color: NAVY }}>Kemi · ZEON assistant</div><div style={{ font: `400 12.5px/1.5 ${D}`, color: INK2 }}>{msg}</div></div>
      </div>
    </Card>
  );
}

export function DiscoveryCard({ text }: { text: string }) {
  return (
    <div style={{ background: NAVY, borderRadius: 16, padding: "20px 22px", color: "#fff" }}>
      <Mono color={T.GOLD}>Customer discovery</Mono>
      <div style={{ font: `600 16px ${P}`, margin: "6px 0" }}>While you wait: Voice of Healthcare</div>
      <div style={{ font: `400 13px/1.55 ${D}`, color: "rgba(255,255,255,.75)", marginBottom: 14 }}>{text}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}><A href="/voh" kind="white" size="sm">Join Customer Discovery</A><A href="/voh#start" kind="onnavy" size="sm">Start the conversation</A></div>
    </div>
  );
}

export function NextSteps({ rows }: { rows: [string, string, [string, string, "navy" | "ghost" | "primary"][]][] }) {
  return (
    <Card pad="20px 22px" style={{ marginBottom: 16 }}>
      <H3>Next on your pathway</H3>
      {rows.map(([t, s, links]) => (
        <div key={t} style={{ padding: "12px 0", borderBottom: "1px solid #F2F5F9" }}>
          <div style={{ font: `600 13px ${D}`, color: NAVY }}>{t}</div><Small>{s}</Small>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>{links.map(([l, h, k]) => <A key={l} href={h} kind={k} size="xs">{l}</A>)}</div>
        </div>
      ))}
    </Card>
  );
}
