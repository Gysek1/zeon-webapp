"use client";
import { useState } from "react";
import { Card, H3, Small, Divider, Select, OptRow, Row, Col, Stepper, A } from "@/components/ui";
import { INSTITUTION_GROUPS, PRICE_SETS, PACKING, DELIVERY, VAT } from "@/lib/data";
import * as T from "@/lib/tokens";

const { NAVY, INK2, BLUE_S, GREEN, GREEN_S, P, D, naira } = T;

export function Estimator() {
  const [inst, setInst] = useState("fth");
  const [otype, setOtype] = useState<"admin" | "indiv">("admin");
  const [item, setItem] = useState("std");
  const [head, setHead] = useState(83);
  const [sets, setSets] = useState(2);
  const p = PRICE_SETS.find((x) => x.key === item)!;
  const q = head * sets, gar = q * p.per, pack = q * PACKING, del = DELIVERY, sub = gar + pack + del, vat = sub * VAT, tot = sub + vat;
  const per = tot / Math.max(head, 1);
  const eta = q > 300 ? "6–8 weeks · delivered in batches" : "6 weeks from deposit";
  const srow = (a: string, b: string) => (
    <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderBottom: "1px solid #EEF1F6", font: `400 13px ${D}`, color: INK2 }}><span>{a}</span><span style={{ fontWeight: 600, color: NAVY, textAlign: "right" }}>{b}</span></div>
  );
  const msg = `Hello ZEON, I'd like a quote: ${head} people × ${sets} sets of ${p.item} (${otype === "admin" ? "admin team order" : "individualised order"}). Estimate ${naira(tot)}.`;
  const params = new URLSearchParams({ type: otype === "admin" ? "admin" : "rep", head: String(head), inst });
  return (
    <Card pad="24px 26px">
      <H3 size="17px">Estimate your order</H3>
      <Small>At MEMACH contract rates — a formal quote follows within 24 hours.</Small>
      <Divider m="16px 0" />
      <Select label="Institution type" id="inst" value={inst} onChange={setInst} groups={INSTITUTION_GROUPS} hint="Primary, secondary and tertiary institutions, schools and industry." />
      <div style={{ font: `500 12px ${D}`, color: INK2, marginBottom: 8 }}>Order type</div>
      <OptRow value={otype} onChange={setOtype} options={[["admin", "Admin team order"], ["indiv", "Individualised order"]]} />
      <div style={{ height: 14 }} />
      <Select label="Item" id="item" value={item} onChange={setItem} options={PRICE_SETS.map((s) => [s.key, `${s.item} — ${naira(s.per)}`])} />
      <Row gap="12px">
        <Col basis="180px"><Stepper label="Headcount" value={head} onChange={setHead} min={1} max={5000} unit="people" /></Col>
        <Col basis="160px"><Stepper label="Sets per person" value={sets} onChange={setSets} min={1} max={4} unit="sets" /></Col>
      </Row>
      <div style={{ marginTop: 16, borderTop: "1px solid #EEF1F6" }}>
        {srow("Sets", String(q))}{srow("Price per set", naira(p.per) + " / set")}{srow("Garments", naira(gar))}{srow("Packing & name labels", naira(pack))}{srow("Delivery", naira(del))}{srow("VAT 7.5%", naira(vat))}{srow("ETA", eta)}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "16px 0 4px" }}>
          <span style={{ font: `600 14px ${P}`, color: NAVY }}>Estimated total</span><span style={{ font: `600 26px ${P}`, color: NAVY }}>{naira(tot)}</span>
        </div>
        {otype === "admin" ? (
          <div style={{ font: `500 12.5px ${D}`, color: "#0050C8", background: BLUE_S, borderRadius: 10, padding: "10px 12px", margin: "8px 0 16px" }}>70% deposit to start · {naira(tot * 0.7)} · balance {naira(tot * 0.3)} before dispatch</div>
        ) : (
          <div style={{ font: `500 12.5px ${D}`, color: GREEN, background: GREEN_S, borderRadius: 10, padding: "10px 12px", margin: "8px 0 16px" }}>Each member pays 100% — about {naira(per)} each — before production starts</div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <A href={`/account?${params}`} style={{ width: "100%" }}>Continue to account setup</A>
        <A href={"https://wa.me/2349027006456?text=" + encodeURIComponent(msg)} kind="ghost" style={{ width: "100%" }}>Send this estimate to WhatsApp</A>
      </div>
    </Card>
  );
}
