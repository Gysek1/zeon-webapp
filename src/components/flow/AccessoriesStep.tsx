"use client";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Card, H2, H3, Para, Small, Note, Tag, B, A, Row, Col, OptRow, ErrorText } from "@/components/ui";
import { ACCESSORIES, ACC_CATS, accImg, accRange } from "@/lib/data";
import { saveTarget, type Target } from "./DesignStep";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, FBD, SOFT, MUTED, INK2, GOLD_T, P, D, M, naira } = T;

function Qty({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const btn = (act: () => void, lab: string, ic: string) => (
    <button type="button" aria-label={`${lab} ${label}`} onClick={act} style={{ width: 34, height: 34, borderRadius: 8, border: 0, background: SOFT, color: NAVY, display: "grid", placeItems: "center", flex: "none" }}><Icon name={ic} size={15} /></button>
  );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, border: `1px solid ${FBD}`, borderRadius: 10, padding: 4, background: "#FFFFFF" }}>
      {btn(() => onChange(Math.max(0, value - 1)), "Fewer", "minus")}
      <input aria-label={`Quantity: ${label}`} type="number" min={0} value={value} onChange={(e) => onChange(Math.max(0, parseInt(e.target.value || "0", 10) || 0))}
        style={{ flex: 1, minWidth: 0, width: 40, border: 0, textAlign: "center", font: `600 15px ${P}`, color: NAVY, background: "transparent" }} />
      {btn(() => onChange(value + 1), "More", "plus")}
    </div>
  );
}

export function RetailBand({ backHref }: { backHref?: string }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 18px", alignItems: "center", background: "#FFFBF2", border: "1px solid #F0E0BE", borderRadius: 16, padding: "18px 20px", marginBottom: 18 }}>
      <span style={{ width: 46, height: 46, borderRadius: 12, background: "#FFFFFF", display: "grid", placeItems: "center", flex: "none" }}><Icon name="lock" size={22} color={GOLD_T} /></span>
      <div style={{ flex: "1 1 360px", minWidth: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}><span style={{ font: `600 15px ${P}`, color: NAVY }}>Retail catalogue — not operational yet</span><Tag>COMING SOON</Tag></div>
        <div style={{ font: `400 13px/1.55 ${D}`, color: INK2, marginTop: 4 }}>ZEON isn’t retailing ready-made scrubs (like FIGS) or off-the-shelf accessories yet. Your scrubs come from the product design step. Use this list to add the other products you need — ZEON sources, brands and delivers them with your order.</div>
      </div>
      <div style={{ flex: "none", display: "flex", flexWrap: "wrap", gap: 8 }}>
        {backHref ? <A href={backHref} kind="ghost" size="sm"><Icon name="back" size={15} /> Product design</A> : null}
        <A href={T.PIN_INSPO} kind="ghost" size="sm">ZEON on Pinterest</A>
      </div>
    </div>
  );
}

export function AccessoriesStep({ target, initial, admin, nextHref, backHref, banner, publicMode }: {
  target?: Target; initial: Record<string, number>; admin: boolean; nextHref: string; backHref?: string; banner?: ReactNode; publicMode?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState<Record<string, number>>(initial || {});
  const [cat, setCat] = useState("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const r = accRange(q);
  const lines = ACCESSORIES.filter((a) => (q[a.key] || 0) > 0).map((a) => `${q[a.key]} × ${a.name}`);
  const go = async (href: string, which: string, clear = false) => {
    if (!target) { router.push(href); return; }
    setBusy(which); setErr("");
    const res = await saveTarget(target, "accessories", { accessories: clear ? {} : q });
    if (!res.ok) { setErr(res.error || "Couldn’t save."); setBusy(null); return; }
    router.push(href);
  };
  const catName = Object.fromEntries(ACC_CATS);
  return (
    <>
      <H2 size="26px" mb={6}>Accessories &amp; other products</H2>
      <Para size="14.5px" mb={18}>{admin ? "Add anything your institution needs apart from scrubs. Quantities are for the whole order — ZEON brands them to match your uniforms." : publicMode ? "Everything ZEON can source and brand for you apart from scrubs. Add them to any order." : "Pick anything you want apart from your scrubs. Everything is optional."}</Para>
      {banner}
      <RetailBand backHref={backHref} />
      <Row gap="20px">
        <Col basis="560px" grow={3}>
          <div style={{ marginBottom: 16 }}><OptRow value={cat} onChange={setCat} variant="blue" pad="8px 14px" options={[["all", "All products"], ...ACC_CATS]} /></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 14 }}>
            {ACCESSORIES.filter((a) => cat === "all" || a.cat === cat).map((a) => (
              <div key={a.key} style={{ display: "flex", flexDirection: "column", background: "#FFFFFF", border: `2px solid ${(q[a.key] || 0) > 0 ? BLUE : BD}`, borderRadius: 16, padding: 10, minWidth: 0 }}>
                <div style={{ height: 120, borderRadius: 10, background: "#FFFFFF", display: "grid", placeItems: "center", overflow: "hidden" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={accImg(a.key)} alt={a.name} style={{ maxWidth: "100%", maxHeight: 120, objectFit: "contain", display: "block" }} />
                </div>
                <div style={{ flex: 1, padding: "10px 4px 0", display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ font: `500 10px ${M}`, letterSpacing: ".08em", color: MUTED }}>{catName[a.cat].toUpperCase()}</span>
                  <span style={{ font: `600 14px/1.3 ${P}`, color: NAVY }}>{a.name}</span>
                  <span style={{ font: `400 12px/1.45 ${D}`, color: MUTED }}>{a.desc}</span>
                  <span style={{ font: `600 12.5px ${D}`, color: NAVY, marginTop: "auto", paddingTop: 6 }}>{naira(a.lo)} – {naira(a.hi)} <span style={{ fontWeight: 400, color: MUTED }}>/ {a.unit}</span></span>
                </div>
                {publicMode ? null : <div style={{ padding: "10px 2px 2px" }}><Qty label={a.name} value={q[a.key] || 0} onChange={(v) => setQ({ ...q, [a.key]: v })} /></div>}
              </div>
            ))}
          </div>
        </Col>
        <Col basis="260px" grow={1}>
          <Card pad="20px 22px" style={{ position: "sticky", top: 16 }}>
            {publicMode ? (
              <>
                <H3>Add these to an order</H3>
                <Small>Accessories are added inside an order — your own scrubs, or your team’s.</Small>
                <div style={{ height: 14 }} />
                <A href="/start" style={{ width: "100%" }}>Design my scrubs</A>
                <div style={{ height: 8 }} />
                <A href="/account" kind="ghost" style={{ width: "100%" }}>Start a team order</A>
                <div style={{ height: 8 }} />
                <A href={T.WA_LINK} kind="wa" style={{ width: "100%" }}>Ask for a quote on WhatsApp</A>
              </>
            ) : (
              <>
                <H3>Your accessories</H3>
                <div style={{ font: `600 26px ${P}`, color: NAVY, margin: "10px 0 2px" }}>{r.n} item{r.n === 1 ? "" : "s"}</div>
                <div style={{ font: `400 12.5px/1.5 ${D}`, color: INK2, marginBottom: 10 }}>{lines.length ? lines.join(" · ") : "Nothing added yet. Accessories are optional."}</div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, font: `400 13px ${D}`, color: INK2, padding: "10px 0", borderTop: "1px solid #EEF1F6" }}><span>Estimate</span><b style={{ color: NAVY, textAlign: "right" }}>{r.n ? `${naira(r.lo)} – ${naira(r.hi)}` : "₦0"}</b></div>
                <Small>Average Nigerian prices from the ZEON product catalogue. {admin ? "ZEON confirms a hospital-specific quotation after quantity, colour codes, branding method, delivery location and quality grade." : "Your order is priced at the “from” price; ZEON confirms any upgrade with you."}</Small>
                <div style={{ height: 14 }} />
                <Note kind="grey" icon="check">Saved to your {admin ? "admin order" : "order"} when you continue.</Note>
                <div style={{ height: 14 }} />
                <ErrorText>{err}</ErrorText>
                <B onClick={() => go(nextHref, "next")} disabled={!!busy} style={{ width: "100%" }}>{busy === "next" ? <span className="zspin" /> : null} Continue to {admin ? "customisation" : "personalisation"} <Icon name="arrow" size={16} color="#fff" /></B>
                <div style={{ height: 8 }} />
                <B kind="ghost" onClick={() => go(nextHref, "skip", true)} disabled={!!busy} style={{ width: "100%" }}>Skip — no accessories</B>
              </>
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
}
