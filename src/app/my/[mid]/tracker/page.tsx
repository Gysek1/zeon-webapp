import { DashShell } from "@/components/Dash";
import { DashTitle, Row, Col, Card, H3, A } from "@/components/ui";
import { TrackBand, TrackLine, Events, KemiNote, DiscoveryCard, NextSteps } from "@/components/Tracker";
import { memberPage } from "@/lib/guards";
import { memberNav } from "@/lib/nav";
import { fmtDate, type Update } from "@/lib/orders";
import { admin } from "@/lib/supabase/admin";
import { stagesFor } from "@/lib/data";
import * as T from "@/lib/tokens";

export const metadata = { title: "Production tracker" };
const { GREEN_B, BLUE, AMBER, MUTED, naira } = T;

export default async function MemberTracker({ params }: { params: Promise<{ mid: string }> }) {
  const { mid } = await params;
  const { me, m, order } = await memberPage(mid, `/my/${mid}/tracker`);
  const st = stagesFor(order.kind);
  const { data: ups } = await admin().from("production_updates").select("*").eq("order_id", order.id).order("created_at");
  const updates = (ups || []) as Update[];
  // a wearer's own "paid" step comes from their own payment
  let cur = Math.min(order.stage + 1, st.length);
  if (order.kind !== "team" && m.paid && cur < 2) cur = 2;
  const times: Record<number, string> = { 0: fmtDate(m.created_at, true) };
  for (const u of updates) times[u.stage] = fmtDate(u.created_at, true);
  const evs: [string, string, string, string][] = [
    ["check", GREEN_B, "Order received", `${m.sub_id || order.code} · ${fmtDate(m.created_at)}`],
    ...(order.kind !== "team" ? [[m.paid ? "check" : "clock", m.paid ? GREEN_B : AMBER, m.paid ? "Paid in full" : "Waiting for your payment", m.paid ? naira(Number(m.amount)) : "Pay from your order review"] as [string, string, string, string]] : []),
    ...updates.map((u) => [u.delayed ? "clock" : "check", u.delayed ? AMBER : GREEN_B, `${st[u.stage]}${u.delayed ? " — delayed" : ""}`, `${u.note || ""}${u.eta ? ` · ETA ${fmtDate(u.eta)}` : ""}`] as [string, string, string, string]),
    ...(cur < st.length ? [["spark", BLUE, `${st[cur]} — next`, order.kind === "group" && order.stage < 2 ? "Production starts when your team is released." : "In progress"] as [string, string, string, string]] : []),
  ];
  const last = updates[updates.length - 1];
  return (
    <DashShell items={memberNav(m, order)} active="Production tracker" name={m.full_name || me.full_name || "You"} org={order.kind === "solo" ? "Individual order" : order.title} points={me.points}>
      <DashTitle title="Production tracker" sub="Your own order only — every stage, every ETA." right={<A href={order.kind === "team" ? `/my/${mid}` : `/my/${mid}/review`} kind="ghost" size="sm">{order.kind === "team" ? "My dashboard" : "My order review"}</A>} />
      <TrackBand title={order.kind === "solo" ? "My order" : order.title} sub={`${m.full_name} · ${m.sizes?.size ? "size " + m.sizes.size : "size to confirm"}`} pid={order.pid ? `${order.pid}` : m.sub_id || order.code}
        pay={order.kind === "team" ? "Paid by your institution" : m.paid ? `Paid in full · ${naira(Number(m.amount))}` : "Not paid yet"} eta={order.eta ? `ETA ${fmtDate(order.eta)}` : "6 weeks from release"} />
      <TrackLine stages={st} cur={cur} times={times} />
      <Row gap="18px">
        <Col basis="460px" grow={3}><Card pad="20px 24px" style={{ marginBottom: 16 }}><H3 size="16px">Stage timeline</H3><Events items={evs} /></Card></Col>
        <Col basis="300px" grow={2}>
          <NextSteps rows={[[m.paid || order.kind === "team" ? "Nothing to do right now" : "Pay for your order", m.paid || order.kind === "team" ? "We’ll message you when each stage finishes." : "Production starts once you’ve paid and your team is released.", [[m.paid || order.kind === "team" ? "My dashboard" : "Pay now", m.paid || order.kind === "team" ? `/my/${mid}` : `/my/${mid}/review`, m.paid || order.kind === "team" ? "ghost" : "primary"]]], ["After delivery: review your fit", "Prompted 2 days after delivery · +50 ZEON Points", [["Reviews & incentives", "/reviews", "ghost"]]]]} />
          <KemiNote msg={last ? `${last.note || st[last.stage]}${last.eta ? ` New ETA: ${fmtDate(last.eta)}.` : ""}` : m.paid ? "You’re paid up. We’ll tell you here the moment production starts." : "Your tracker updates here, by email and on WhatsApp."} />
          <DiscoveryCard text="A 25-minute conversation about your shifts and your scrubs. Talk with ZEON’s AI researcher. Earn 200 ZEON Points." />
          <div style={{ height: 1, color: MUTED }} />
        </Col>
      </Row>
    </DashShell>
  );
}
