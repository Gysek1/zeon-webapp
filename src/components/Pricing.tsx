import type { ReactNode } from "react";
import { Card, Kicker, H3, Small, Tag, Badge, Line, Row, Col, Panel, Table, Note } from "./ui";
import { PRICE_SETS, PACKING, DELIVERY, VAT, ETA_WEEKS } from "@/lib/data";
import * as T from "@/lib/tokens";
import { Icon as IconSvg } from "./Icon";

const { NAVY, BLUE, MUTED, INK2, BLUE_S, P, D, M, naira } = T;

export function PriceRows() {
  return (
    <>
      {PRICE_SETS.map((s) => (
        <div key={s.key} style={{ display: "flex", justifyContent: "space-between", gap: 14, alignItems: "flex-start", padding: "12px 0", borderBottom: "1px solid #F2F5F9" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ font: `600 13.5px ${P}`, color: NAVY }}>{s.item}</div>
            <div style={{ font: `400 11.5px/1.5 ${D}`, color: MUTED, marginTop: 2 }}>{s.basis} · fabric {naira(s.fabric)} · workmanship {naira(s.work)} · name &amp; logo {naira(s.brand)}</div>
          </div>
          <div style={{ font: `600 16px ${P}`, color: NAVY, whiteSpace: "nowrap" }}>{naira(s.per)}</div>
        </div>
      ))}
    </>
  );
}

export function PriceSummary({ title = "Price summary — current price per set" }: { title?: string }) {
  const allin = (PRICE_SETS[0].per + PACKING) * (1 + VAT);
  return (
    <Row gap="18px">
      <Col basis="440px" grow={3}>
        <Card>
          <Kicker>Price per set · MEMACH contract rates</Kicker>
          <H3 size="17px">{title}</H3>
          <Small>Per set = top + trouser. Rates from ZEON’s signed MEMACH bill of quantities; your quote follows the same build-up.</Small>
          <div style={{ marginTop: 6 }}><PriceRows /></div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "14px 0" }}>
            <Tag kind="grey">+ {naira(PACKING)} packing &amp; name label / garment</Tag><Tag kind="grey">+ {naira(DELIVERY)} delivery / order</Tag><Tag kind="grey">+ 7.5% VAT</Tag>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap", background: BLUE_S, borderRadius: 12, padding: "14px 16px" }}>
            <span style={{ font: `500 13px ${D}`, color: "#0050C8" }}>Standard scrub set, all-in<br /><span style={{ fontSize: 11.5, color: MUTED }}>incl. packing and VAT</span></span>
            <span style={{ font: `600 26px ${P}`, color: NAVY }}>{naira(allin)}</span>
          </div>
        </Card>
      </Col>
      <Col basis="320px" grow={2}>
        <Card style={{ marginBottom: 16 }}>
          <Kicker>ETA</Kicker>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ font: `600 32px ${P}`, color: NAVY }}>6 weeks</span><span style={{ font: `400 13px ${D}`, color: MUTED }}>from deposit and measurements</span>
          </div>
          <div style={{ marginTop: 8 }}>
            {ETA_WEEKS.map(([a, b]) => (
              <div key={a} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid #F2F5F9" }}>
                <span style={{ flex: "none", width: 78, font: `500 11.5px ${M}`, color: BLUE, paddingTop: 2 }}>{a.toUpperCase()}</span>
                <span style={{ font: `400 12.5px/1.5 ${D}`, color: INK2 }}>{b}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12 }}><Small>Large orders can be delivered in batches, department by department.</Small></div>
        </Card>
        <Card>
          <Kicker>Summary · MEMACH contract</Kicker>
          <div style={{ font: `400 12px ${D}`, color: MUTED, margin: "-4px 0 8px" }}>83 staff · 221 garments · RFQ MEMACH/REQ/UNIFORM/2026/005</div>
          <Line a="Core uniforms · 138 garments" b={naira(3546800)} />
          <Line a="Ankara line · 83 garments" b={naira(1635000)} />
          <Line a="Packing, name tags & delivery" b={naira(329000)} />
          <Line a="Subtotal" b={naira(5510800)} />
          <Line a="VAT 7.5%" b={naira(413310)} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "12px 0 6px" }}>
            <span style={{ font: `600 14px ${P}`, color: NAVY }}>Contract total</span><span style={{ font: `600 22px ${P}`, color: NAVY }}>{naira(5924110)}</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}><Badge kind="grey">₦26,806 per garment</Badge><Badge kind="grey">₦71,375 per staff member</Badge></div>
        </Card>
      </Col>
    </Row>
  );
}

export function PaymentTables() {
  const admin: [string, "grey" | "blue" | "green" | "navy", string, string][] = [
    ["Unpaid", "grey", "Order built and invoice issued", "—"],
    ["Deposit paid", "blue", "70% received. Production starts after measurements and first-article approval.", "70%"],
    ["Balance paid", "green", "30% received. Released for dispatch — no full payment, no dispatch.", "30%"],
    ["Delivered", "navy", "Packed by name and department, delivered to the hospital.", "—"],
  ];
  const indiv: typeof admin = [
    ["Not paid", "grey", "Member has built and sized their order.", "—"],
    ["Paid in full", "green", "Member paid 100% of their own order. Nothing starts before this.", "100%"],
    ["Team released", "blue", "Every member has paid (or the deadline passed for those who did) — production starts.", "—"],
    ["Delivered", "navy", "Delivered to the representative or to each member’s address.", "—"],
  ];
  const t = (rows: typeof admin) => <Table cols={["Status", "What it means", "Pay"]} rows={rows.map(([a, k, b, c]) => [<Badge key="b" kind={k}>{a}</Badge>, b, <b key="c" style={{ font: `600 13px ${P}` }}>{c}</b>])} widths="130px 1fr 54px" minw="420px" />;
  return (
    <Row gap="18px">
      <Col basis="420px">
        <Panel title="Admin team order · one invoice" right={<Badge kind="gold">70% / 30%</Badge>}>
          {t(admin)}
          <div style={{ padding: "14px 20px" }}><Note kind="gold" icon="gift">Pay 100% upfront and every wearer gets a free branded accessory.</Note></div>
        </Panel>
      </Col>
      <Col basis="420px">
        <Panel title="Individualised order · each member pays" right={<Badge kind="blue">100% before production</Badge>}>
          {t(indiv)}
          <div style={{ padding: "14px 20px" }}><Note kind="blue" icon="lock">Each member pays 100% of their order before production starts — no deposits, no part payments.</Note></div>
        </Panel>
      </Col>
    </Row>
  );
}

export function StageBar({ stages, done, now, small }: { stages: string[]; done: number; now?: number; small?: boolean }): ReactNode {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: small ? "10px 6px" : "10px 8px" }}>
      {stages.map((s, i) => (
        <div key={s} style={{ flex: small ? "1 1 70px" : "1 1 90px", minWidth: small ? 64 : 80 }}>
          <div style={{ height: 4, background: i < done ? T.GREEN_B : i === now ? BLUE : T.BD, borderRadius: 999, marginBottom: small ? 7 : 10 }} />
          <div style={{ font: `500 ${small ? "11px" : "12px"} ${D}`, color: i <= (now ?? done - 1) ? NAVY : MUTED }}>{s}</div>
        </div>
      ))}
    </div>
  );
}

export function ResearchBanner() {
  return (
    <a href="/voh" style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", background: NAVY, borderRadius: 16, padding: "18px 20px", color: "#fff", marginBottom: 18 }}>
      <span style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(255,255,255,.1)", display: "grid", placeItems: "center", flex: "none" }}><IconSvg name="chat" size={22} color={T.GOLD} /></span>
      <span style={{ flex: "1 1 260px", minWidth: 0 }}>
        <span style={{ display: "block", font: `600 15px ${P}`, color: "#fff" }}>Take part in Voice of Healthcare</span>
        <span style={{ display: "block", font: `400 12.5px/1.5 ${D}`, color: "rgba(255,255,255,.72)", marginTop: 2 }}>A 25-minute conversation with ZEON’s AI researcher about your shifts, your scrubs and your work. Earn 200 ZEON Points.</span>
      </span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, font: `600 13px ${D}`, color: NAVY, background: T.GOLD, borderRadius: 999, padding: "10px 16px" }}>Join the research <IconSvg name="arrow" size={15} color={NAVY} /></span>
    </a>
  );
}
