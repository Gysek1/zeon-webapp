import { redirect } from "next/navigation";
import { DashShell } from "@/components/Dash";
import { DashTitle, Card, H3, Small, Row, Col, A, Note } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Garment } from "@/components/Garment";
import { PayBox, PaymentStatus } from "@/components/orders/PayBox";
import { ConfirmButton } from "@/components/flow/ConfirmButton";
import { ResearchPopup } from "@/components/ResearchPopup";
import { memberPage } from "@/lib/guards";
import { memberNav } from "@/lib/nav";
import { memberQuote, repPct, fmtDate, type Payment } from "@/lib/orders";
import { admin } from "@/lib/supabase/admin";
import { bank } from "@/lib/bank";
import { ACCESSORIES } from "@/lib/data";
import * as T from "@/lib/tokens";

export const metadata = { title: "My order review" };
const { NAVY, BLUE, BLUE_S, MUTED, INK2, P, D, naira } = T;
const FILL: Record<string, string> = { navy: "#1F2F5C", wine: "#6B1F2E", teal: "#138A8A", ceil: "#8FB4D9" };
const PLACE: Record<string, string> = { lc: "left chest", rc: "right chest", ls: "left sleeve", rs: "right sleeve" };

export default async function MemberReview({ params }: { params: Promise<{ mid: string }> }) {
  const { mid } = await params;
  const { me, m, order, self } = await memberPage(mid, `/my/${mid}/review`);
  if (order.kind === "team") redirect(`/my/${mid}`);
  const q = memberQuote(m, order.kind, repPct(order));
  const db = admin();
  const [{ data: pays }, { data: owner }] = await Promise.all([
    db.from("payments").select("*").eq("member_id", mid).order("created_at"),
    db.from("profiles").select("full_name").eq("id", order.owner_id).maybeSingle(),
  ]);
  const payments = (pays || []) as Payment[];
  const pending = payments.some((p) => p.status === "submitted");
  const confirmed = !!m.sent_to_rep_at && Number(m.amount) > 0;
  const amount = confirmed ? Number(m.amount) : q.total;
  const c = m.customisation || {};
  const ms = m.sizes?.measurements || {};
  const fill = FILL[m.design?.sketch?.colour || "navy"] || "#1F2F5C";
  const items: [React.ReactNode, string, string, string][] = [
    [<Garment key="g" kind="top" fill={fill} label={q.set.item} w={48} />, `${q.set.item} × ${q.sets}`, `${m.design?.colours || "Colour from your design"} · ${m.sizes?.size ? "size " + m.sizes.size : "size to confirm"} · ${m.sizes?.fit || "fitted"} · ${m.design?.fabric || "antimicrobial"}`, naira(q.per * q.sets)],
    [<Icon key="p" name="pen" size={22} color={BLUE} />, c.ctype === "tag" ? "Metal name tag" : c.ctype === "vel" ? "Velcro patch" : "Name + department embroidery", `${c.l1 || ""}${c.l2 ? " / " + c.l2 : ""} · ${PLACE[c.place || "lc"]}${c.ctype === "emb" || !c.ctype ? " · included in the set price" : ""}`, c.ctype === "vel" ? naira(2500) : c.ctype === "tag" ? naira(3500) : "Included"],
    ...ACCESSORIES.filter((a) => (m.accessories?.[a.key] || 0) > 0).map((a) => [<Icon key={a.key} name="gift" size={22} color={BLUE} />, `${a.name} × ${m.accessories[a.key]}`, `From ${naira(a.lo)} per ${a.unit}`, naira(a.lo * m.accessories[a.key])] as [React.ReactNode, string, string, string]),
  ];
  const when = (s: string) => fmtDate(s, true);

  return (
    <DashShell items={memberNav(m, order)} active="My order review" name={m.full_name || me.full_name || "You"} org={order.kind === "solo" ? "Individual order" : order.title} points={me.points}>
      <DashTitle title="My order review" sub="Check your items, sizes and embroidery, then pay for your order."
        right={m.paid ? null : <><A href={`/my/${mid}/sizing`} kind="ghost" size="sm">Edit sizes</A><A href={`/my/${mid}/design`} kind="ghost" size="sm">Edit design</A><A href={`/my/${mid}/accessories`} kind="ghost" size="sm">Edit accessories</A></>} />
      <Row gap="20px">
        <Col basis="460px" grow={3}>
          <Card pad="22px 24px" style={{ marginBottom: 16 }}>
            <H3 size="16px">Your items, sizes and embroidery</H3>
            {items.map(([vis, n, meta, price], i) => (
              <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", padding: "14px 0", borderBottom: "1px solid #F2F5F9" }}>
                <div style={{ width: 64, height: 64, borderRadius: 12, background: i === 0 ? "#F2F5F9" : BLUE_S, display: "grid", placeItems: "center", flex: "none" }}>{vis}</div>
                <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: `600 14px ${P}`, color: NAVY }}>{n}</div><Small>{meta}</Small></div>
                <div style={{ font: `600 14px ${P}`, color: NAVY }}>{price}</div>
              </div>
            ))}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 16 }}>
              {[["Size", m.sizes?.size ? `${m.sizes.size} · ${m.sizes.fit || "fitted"}` : "Not set"], ["Measurements", ms.chest ? `${ms.chest} / ${ms.waist || "–"} / ${ms.hip || "–"} cm` : m.sizes?.method === "session" ? "Session booked" : "From size chart"], ["Mockup", c.approved ? "Approved ✓" : "Not approved yet"], ["Sub-ID", m.sub_id || "—"]].map(([a, b]) => (
                <div key={a}><div style={{ font: `400 11.5px ${D}`, color: MUTED }}>{a}</div><div style={{ font: `600 13.5px ${D}`, color: NAVY, marginTop: 2 }}>{b}</div></div>
              ))}
            </div>
          </Card>
          <Card pad="22px 24px">
            <H3 size="16px">Order details and summary</H3>
            {[...(order.kind === "group" ? [["Team", order.title], ["Representative", owner?.full_name || "—"]] : [["Order", "Individual order"]]), ["Order ID", order.code], ["Payment deadline", order.deadline ? fmtDate(order.deadline) : "Before production"], ["Delivery", order.kind === "group" ? `To your rep${order.institution_name ? " at " + order.institution_name : ""}` : "To your address — ZEON confirms on WhatsApp"]].map(([a, b]) => (
              <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "9px 0", borderBottom: "1px solid #F2F5F9", font: `400 13px ${D}`, color: MUTED }}><span>{a}</span><span style={{ color: NAVY, textAlign: "right" }}>{b}</span></div>
            ))}
            <div style={{ marginTop: 16 }}>
              {confirmed ? <Note kind="green" icon="check">{order.kind === "group" ? `Sent ${fmtDate(m.sent_to_rep_at, true)}. Your order appears on your representative’s dashboard.` : `Confirmed ${fmtDate(m.sent_to_rep_at, true)}.`}</Note>
                : self ? <ConfirmButton memberId={mid} label={order.kind === "group" ? "Confirm and send to my representative" : "Confirm my order"} /> : <Small>Waiting for the member to confirm.</Small>}
            </div>
          </Card>
        </Col>
        <Col basis="320px" grow={2}>
          {m.paid ? (
            <div style={{ background: NAVY, borderRadius: 16, padding: "16px 18px", color: "#fff", marginBottom: 16 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}><Icon name="check" size={20} color={T.GOLD} sw={3} /><div style={{ font: `600 14px ${P}` }}>Paid · {naira(amount)}</div></div>
              <div style={{ font: `400 12.5px/1.5 ${D}`, color: "rgba(255,255,255,.75)", marginTop: 6 }}>{order.kind === "group" ? "Production starts when your team is released — when everyone has paid, or on the deadline." : "Your production tracker is live."}</div>
              <div style={{ marginTop: 10 }}><A href={`/my/${mid}`} kind="white" size="sm">Go to my dashboard</A></div>
            </div>
          ) : null}
          <Card pad="22px 24px" style={{ marginBottom: 16 }}>
            <H3 size="16px">Payment</H3>
            <Small>Each wearer pays 100% before production starts — no deposits.</Small>
            <div style={{ margin: "12px 0" }}>
              {q.lines.map(([a, b]) => <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "9px 0", borderBottom: "1px solid #F2F5F9", font: `400 13px ${D}`, color: INK2 }}><span>{a}</span><span style={{ color: NAVY }}>{naira(b)}</span></div>)}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "10px 0 14px" }}><span style={{ font: `600 14px ${P}` }}>Total</span><span style={{ font: `600 26px ${P}`, color: NAVY }}>{naira(amount)}</span></div>
            {confirmed && amount !== q.total ? <div style={{ marginBottom: 10 }}><Note kind="gold" icon="bell">You changed your order after confirming. Confirm again to update the total.</Note><div style={{ marginTop: 8 }}><ConfirmButton memberId={mid} label="Update my total" /></div></div> : null}
            {payments.map((p) => <div key={p.id} style={{ marginBottom: 8 }}><PaymentStatus status={p.status} amount={Number(p.amount)} kind={p.kind} note={p.note} when={when(p.created_at)} /></div>)}
            {m.paid || pending ? null : self ? (
              <PayBox orderId={order.id} memberId={mid} kind="full" amount={amount} label={`Send receipt for ${naira(amount)}`} bank={bank()} reference={m.sub_id || order.code}
                disabled={!confirmed} disabledText={order.kind === "group" ? "Confirm and send to your rep first" : "Confirm your order first"} />
            ) : <Small>Only the wearer can pay for this order.</Small>}
          </Card>
          <Card pad="18px 22px">
            <H3>After you pay</H3>
            {(order.kind === "group" ? [["users", "Your order rolls up into the team summary on your rep’s dashboard."], ["lock", "The team order is released when every member has paid."], ["truck", "Then your production tracker goes live — ETA 6 weeks from release."]] : [["check", "ZEON confirms your transfer and issues your Product ID."], ["truck", "Your production tracker goes live — ETA 6 weeks."], ["star", "Review your fit after delivery and earn ZEON Points."]]).map(([i, t]) => (
              <div key={t} style={{ display: "flex", gap: 10, padding: "8px 0", font: `400 12.5px/1.5 ${D}`, color: INK2 }}><Icon name={i} size={16} color={BLUE} /><span>{t}</span></div>
            ))}
          </Card>
        </Col>
      </Row>
      {pending || m.paid ? <ResearchPopup context={`member-review ${order.code}`} /> : null}
    </DashShell>
  );
}
