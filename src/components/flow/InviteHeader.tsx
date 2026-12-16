import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Tag } from "@/components/ui";
import * as T from "@/lib/tokens";

const { NAVY, BD, MUTED, BLUE, P, D, M } = T;

export function InviteHeader({ code, logo, kicker, title, body }: { code: string; logo?: string | null; kicker: string; title: string; body: string }) {
  return (
    <div style={{ background: NAVY, padding: "30px clamp(20px,4vw,48px) 32px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Link href="/" aria-label="ZEON home"><img src="/brand/zeon-logo-white.png" alt="ZEON" style={{ height: 22, display: "block" }} /></Link>
        <Tag>{code}</Tag>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center" }}>
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" style={{ width: 56, height: 68, objectFit: "contain", background: "#fff", borderRadius: 12, padding: 6 }} />
        ) : <span style={{ width: 56, height: 56, borderRadius: 14, background: "rgba(255,255,255,.1)", display: "grid", placeItems: "center" }}><Icon name="users" size={28} color={T.GOLD} /></span>}
        <div style={{ minWidth: 0, flex: "1 1 400px" }}>
          <div style={{ font: `500 11px ${M}`, letterSpacing: ".1em", color: T.GOLD, marginBottom: 8 }}>{kicker}</div>
          <h1 style={{ font: `600 clamp(24px,3vw,32px)/1.2 ${P}`, color: "#fff", margin: "0 0 8px" }}>{title}</h1>
          <p style={{ font: `400 14.5px/1.6 ${D}`, color: "rgba(255,255,255,.78)", margin: 0 }}>{body}</p>
        </div>
      </div>
    </div>
  );
}

export function SimpleSteps({ steps, cur }: { steps: string[]; cur: number }) {
  return (
    <div style={{ background: "#fff", borderBottom: `1px solid ${BD}`, padding: "14px clamp(20px,4vw,48px)", overflowX: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", minWidth: "max-content", maxWidth: 820 }}>
        {steps.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flex: "none" }}>
              <span style={{ width: 24, height: 24, borderRadius: 999, background: i === cur ? BLUE : BD, color: i === cur ? "#fff" : MUTED, font: `600 11.5px ${D}`, display: "grid", placeItems: "center" }}>{i + 1}</span>
              <span style={{ font: `${i === cur ? 600 : 500} 12.5px ${D}`, color: i === cur ? NAVY : MUTED }}>{s}</span>
            </div>
            {i < steps.length - 1 ? <div style={{ flex: "1 1 20px", height: 1, background: "#DBE1EA", margin: "0 10px", minWidth: 12 }} /> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ClosedInvite({ title, body }: { title: string; body: string }) {
  return (
    <div style={{ maxWidth: 560, margin: "60px auto", padding: "0 20px", textAlign: "center" }}>
      <h1 style={{ font: `600 26px ${P}`, color: NAVY }}>{title}</h1>
      <p style={{ font: `400 14.5px/1.6 ${D}`, color: T.INK2 }}>{body}</p>
      <a href={T.WA_LINK} style={{ font: `600 13px ${D}` }}>Message ZEON on WhatsApp</a>
    </div>
  );
}
